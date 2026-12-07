use std::collections::HashSet;

use crate::models::{ConnectedRepository, RepoScan};
use crate::support::findings_engine::RawFinding;
use crate::support::github_app_client::CheckAnnotation;
use crate::support::repo_scanner::StoredFinding;
use crate::support::supply_chain_scanner::LOCKFILE_NAMES;
use crate::support::{github_app_client, repo_scanner, rule_exceptions, scanner_tools};

/// Largest diff (bytes) that is analysed; anything beyond is ignored.
const MAX_DIFF_BYTES: usize = 500_000;

const MAX_COMMENT_ROWS: usize = 20;

const SEVERITY_ORDER: [&str; 4] = ["critical", "high", "medium", "low"];

/// Severities serious enough to fail the Check Run when a repository has merge-blocking enabled.
const BLOCKING_SEVERITIES: [&str; 2] = ["critical", "high"];

const CHECK_NAME: &str = "Logwatch Security Review";

pub struct ReviewResult {
    pub risk_level: String,
    pub summary: String,
    pub findings: Vec<StoredFinding>,
    /// Semgrep/Gitleaks/OSV-Scanner results against the PR's actual head commit, scoped to the
    /// files the PR touches (OSV-Scanner only runs at all when a lockfile is among them). Kept
    /// separate from `findings` because they're sourced as plain text, not the native scanner's
    /// `&'static str`-based rule table — both still feed the same central findings table and PR
    /// comment/annotations.
    pub tool_findings: Vec<RawFinding>,
    pub comment_posted: bool,
    pub comment_id: Option<i64>,
    pub check_run_id: Option<i64>,
    pub check_conclusion: Option<String>,
}

/// Reviews one pull request: reads its diff from GitHub, runs the static security checks on the
/// added lines (and the unchanged lines around them) plus Semgrep/Gitleaks/OSV-Scanner against an
/// actual checkout of the PR's head commit, posts or updates a comment, and reports pass/fail to
/// GitHub's Checks API (with inline annotations) so the result shows up directly in the PR's
/// status and "Files changed" tab.
///
/// Two things keep this from re-flagging code the PR didn't actually introduce: a rule this
/// repository has suppressed is dropped outright, and a context-line finding (existing code
/// merely shown around the change, not part of it) is dropped when the repository's last full
/// scan already knows about it at that same file and rule — it's already visible on the Code
/// Scans page, so repeating it on every PR would just be noise. Only findings the PR itself adds
/// (native or tool-found) can fail the check or block a merge; context findings are always
/// informational.
///
/// AI-assisted explanation (a sibling concern in the original app, gated behind an active
/// Platform plan) is deliberately not ported yet — the summary is always the plain finding count.
pub async fn review(
    installation_id: &str,
    repository: &ConnectedRepository,
    pr_number: i32,
    head_sha: &str,
    previous_comment_id: Option<i64>,
) -> laravel::Result<ReviewResult> {
    // Started as early as possible so the PR shows a pending security check immediately, rather
    // than only once the diff analysis finishes. Degrades to `None` (never errors) when the app
    // wasn't granted the Checks permission — the review still runs and comments either way.
    let check_run_id =
        github_app_client::create_check_run(installation_id, &repository.full_name, head_sha, CHECK_NAME)
            .await
            .unwrap_or(None);

    let full_diff =
        github_app_client::pull_request_diff(installation_id, &repository.full_name, pr_number as i64).await?;

    let diff = truncate_bytes(&full_diff, MAX_DIFF_BYTES);
    let mut findings = repo_scanner::analyze_diff(diff);

    let excluded_rules = rule_exceptions::active_rules(repository.id).await.unwrap_or_default();
    rule_exceptions::filter(&mut findings, &excluded_rules);

    let baseline = baseline_pairs(repository.id).await;
    if !baseline.is_empty() {
        findings.retain(|finding| finding.introduced || !in_baseline(finding, &baseline));
    }

    let touched = touched_files(diff);
    let mut tool_findings = run_tools(installation_id, &repository.full_name, head_sha, &touched).await;
    if !excluded_rules.is_empty() {
        tool_findings.retain(|finding| !excluded_rules.contains(&finding.rule));
    }

    let introduced_count = findings.iter().filter(|finding| finding.introduced).count() + tool_findings.len();
    let risk_level = worst_severity(
        findings
            .iter()
            .filter(|finding| finding.introduced)
            .map(|finding| finding.severity)
            .chain(tool_findings.iter().map(|finding| finding.severity.as_str())),
    );

    let summary = if introduced_count > 0 {
        format!("{introduced_count} potential security issue(s) found in the changes.")
    } else if findings.is_empty() {
        "No security issues were found in the changes.".to_string()
    } else {
        format!(
            "No issues in the changed lines themselves, but {} nearby existing issue(s) may be worth a look.",
            findings.len()
        )
    };

    let body = comment_body(&summary, &findings, &tool_findings);
    let comment_id = post_or_update_comment(
        installation_id,
        &repository.full_name,
        pr_number as i64,
        &body,
        previous_comment_id,
    )
    .await?;

    let check_conclusion = if let Some(check_run_id) = check_run_id {
        let conclusion = check_conclusion(repository, &risk_level, introduced_count);

        let mut annotations = check_annotations(&findings);
        annotations.extend(tool_annotations(&tool_findings));

        let _ = github_app_client::complete_check_run(
            installation_id,
            &repository.full_name,
            check_run_id,
            conclusion,
            CHECK_NAME,
            &summary,
            &annotations,
        )
        .await;

        Some(conclusion.to_string())
    } else {
        None
    };

    Ok(ReviewResult {
        risk_level,
        summary,
        findings,
        tool_findings,
        comment_posted: comment_id.is_some(),
        comment_id,
        check_run_id,
        check_conclusion,
    })
}

/// Runs Semgrep and Gitleaks against the PR's actual head commit, kept to the files the PR
/// touches, and OSV-Scanner too when a lockfile is among them (a dependency bump can introduce a
/// vulnerability without "adding a line" in the usual sense, so it isn't file-diff-filtered).
/// Any failure (clone failed, a tool isn't installed, timed out) is logged and treated as "no
/// additional findings" — the native diff scanner's result always stands on its own regardless.
async fn run_tools(
    installation_id: &str,
    full_name: &str,
    head_sha: &str,
    touched: &HashSet<String>,
) -> Vec<RawFinding> {
    let dir = match scanner_tools::clone_repository_at(installation_id, full_name, head_sha).await {
        Ok(dir) => dir,
        Err(error) => {
            tracing::warn!("pr review: could not check out {full_name}@{head_sha} for external tools: {error}");
            return Vec::new();
        }
    };

    let mut findings = Vec::new();

    match scanner_tools::run_semgrep(&dir).await {
        Ok(found) => findings.extend(scanner_tools::filter_by_files(found, touched)),
        Err(error) => tracing::warn!("pr review: semgrep failed for {full_name}@{head_sha}: {error}"),
    }

    match scanner_tools::run_gitleaks(&dir).await {
        Ok(found) => findings.extend(scanner_tools::filter_by_files(found, touched)),
        Err(error) => tracing::warn!("pr review: gitleaks failed for {full_name}@{head_sha}: {error}"),
    }

    if touched
        .iter()
        .any(|file| LOCKFILE_NAMES.contains(&file.rsplit('/').next().unwrap_or(file)))
    {
        match scanner_tools::run_osv_scanner(&dir).await {
            Ok(found) => findings.extend(found),
            Err(error) => tracing::warn!("pr review: osv-scanner failed for {full_name}@{head_sha}: {error}"),
        }
    }

    scanner_tools::cleanup(&dir).await;

    findings
}

/// Every file path a diff's `+++ b/path` headers name — what the PR actually touches, used to
/// scope Semgrep/Gitleaks results to the PR's own changes rather than the whole repository.
fn touched_files(diff: &str) -> HashSet<String> {
    diff.lines()
        .filter_map(|row| row.strip_prefix("+++ "))
        .map(|rest| rest.strip_prefix("b/").unwrap_or(rest).to_string())
        .filter(|path| path != "/dev/null")
        .collect()
}

/// Posts a fresh PR comment, unless an earlier push to the same PR already has one — in which
/// case that comment is edited in place, so five pushes leave one up-to-date comment instead of
/// five. Falls back to posting a new comment when the old one can no longer be edited (for
/// example, it was deleted).
async fn post_or_update_comment(
    installation_id: &str,
    full_name: &str,
    pr_number: i64,
    body: &str,
    previous_comment_id: Option<i64>,
) -> laravel::Result<Option<i64>> {
    if let Some(comment_id) = previous_comment_id
        && github_app_client::update_pull_request_comment(installation_id, full_name, comment_id, body).await?
    {
        return Ok(Some(comment_id));
    }

    github_app_client::comment_on_pull_request(installation_id, full_name, pr_number, body).await
}

/// The (rule, file) pairs already known from this repository's latest completed full-repository
/// scan — the baseline a PR review's context-line findings are checked against.
async fn baseline_pairs(connected_repository_id: i64) -> HashSet<(String, String)> {
    let scan = RepoScan::query()
        .filter(RepoScan::connected_repository_id.eq(connected_repository_id) & RepoScan::status.eq("completed"))
        .latest(RepoScan::id)
        .first()
        .await
        .ok()
        .flatten();

    let Some(scan) = scan else { return HashSet::new() };
    let Some(findings_json) = scan.findings else {
        return HashSet::new();
    };
    let Ok(value) = serde_json::from_str::<serde_json::Value>(&findings_json) else {
        return HashSet::new();
    };
    let Some(array) = value.as_array() else {
        return HashSet::new();
    };

    array
        .iter()
        .filter_map(|finding| {
            let rule = finding.get("rule")?.as_str()?.to_string();
            let file = finding.get("file")?.as_str()?.to_string();
            Some((rule, file))
        })
        .collect()
}

fn in_baseline(finding: &StoredFinding, baseline: &HashSet<(String, String)>) -> bool {
    match &finding.file {
        Some(file) => baseline.contains(&(finding.rule.to_string(), file.clone())),
        None => false,
    }
}

/// `success` when the PR itself introduces nothing, `failure` only when the repository has
/// merge-blocking enabled and the worst *introduced* finding is critical/high, `neutral`
/// otherwise — context-only findings never change the conclusion.
fn check_conclusion(repository: &ConnectedRepository, risk_level: &str, introduced_count: usize) -> &'static str {
    if introduced_count == 0 {
        return "success";
    }

    if repository.block_merge_on_findings && BLOCKING_SEVERITIES.contains(&risk_level) {
        return "failure";
    }

    "neutral"
}

fn check_annotations(findings: &[StoredFinding]) -> Vec<CheckAnnotation> {
    findings
        .iter()
        .filter_map(|finding| {
            let file = finding.file.clone()?;

            let level = if !finding.introduced {
                "notice"
            } else {
                match finding.severity {
                    "critical" | "high" => "failure",
                    "medium" => "warning",
                    _ => "notice",
                }
            };

            let title = if finding.introduced {
                finding.title.to_string()
            } else {
                format!("{} (existing code nearby)", finding.title)
            };

            Some(CheckAnnotation {
                path: file,
                line: (finding.line.max(1)) as u32,
                level,
                title,
                message: format!("{}\n\nRemediation: {}", finding.detail, finding.remediation),
            })
        })
        .collect()
}

fn tool_annotations(findings: &[RawFinding]) -> Vec<CheckAnnotation> {
    findings
        .iter()
        .filter_map(|finding| {
            let file = finding.file.clone()?;

            let level = match finding.severity.as_str() {
                "critical" | "high" => "failure",
                "medium" => "warning",
                _ => "notice",
            };

            Some(CheckAnnotation {
                path: file,
                line: finding.line.map(|line| line.max(1) as u32).unwrap_or(1),
                level,
                title: finding.title.clone(),
                message: format!("{}\n\nRemediation: {}", finding.detail, finding.remediation),
            })
        })
        .collect()
}

/// Truncates at the nearest character boundary at or before `max_bytes`, so a multi-byte UTF-8
/// sequence straddling the cut point isn't split.
fn truncate_bytes(text: &str, max_bytes: usize) -> &str {
    if text.len() <= max_bytes {
        return text;
    }

    let mut end = max_bytes;
    while !text.is_char_boundary(end) {
        end -= 1;
    }

    &text[..end]
}

fn worst_severity<'a>(severities: impl Iterator<Item = &'a str>) -> String {
    let severities: Vec<&str> = severities.collect();

    for level in SEVERITY_ORDER {
        if severities.contains(&level) {
            return level.to_string();
        }
    }

    "low".to_string()
}

fn comment_body(summary: &str, findings: &[StoredFinding], tool_findings: &[RawFinding]) -> String {
    let mut body = format!("### Logwatch security review\n\n{summary}\n");

    if findings.is_empty() && tool_findings.is_empty() {
        return body;
    }

    if !findings.is_empty() {
        body.push_str("\n| Severity | Finding | Location | Scope |\n| --- | --- | --- | --- |\n");

        for finding in findings.iter().take(MAX_COMMENT_ROWS) {
            let location = match &finding.file {
                Some(file) => format!("`{file}:{}`", finding.line),
                None => "—".to_string(),
            };

            let scope = if finding.introduced { "Added" } else { "Nearby" };

            body.push_str(&format!(
                "| {} | {} | {location} | {scope} |\n",
                finding.severity, finding.title
            ));
        }

        if findings.len() > MAX_COMMENT_ROWS {
            body.push_str(&format!(
                "\n…and {} more in the Logwatch dashboard.\n",
                findings.len() - MAX_COMMENT_ROWS
            ));
        }
    }

    if !tool_findings.is_empty() {
        body.push_str("\n**Additional findings from Semgrep / Gitleaks / OSV-Scanner:**\n\n");
        body.push_str("| Severity | Finding | Location |\n| --- | --- | --- |\n");

        for finding in tool_findings.iter().take(MAX_COMMENT_ROWS) {
            let location = match (&finding.file, finding.line) {
                (Some(file), Some(line)) => format!("`{file}:{line}`"),
                (Some(file), None) => format!("`{file}`"),
                _ => "—".to_string(),
            };

            body.push_str(&format!("| {} | {} | {location} |\n", finding.severity, finding.title));
        }

        if tool_findings.len() > MAX_COMMENT_ROWS {
            body.push_str(&format!(
                "\n…and {} more in the Logwatch dashboard.\n",
                tool_findings.len() - MAX_COMMENT_ROWS
            ));
        }
    }

    body
}
