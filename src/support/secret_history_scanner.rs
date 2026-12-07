use std::collections::HashSet;

use serde::Serialize;

use crate::support::github_app_client;
use crate::support::repo_scanner;

/// Walks a repository's recent commit history looking for secrets that were committed and later
/// removed — the current-file checks the PR review bot and full-repo scanner already run can't
/// see these, since by definition the secret is gone from HEAD by the time anyone looks. Reuses
/// `repo_scanner`'s exact same secret-detection rules against each commit's own diff, rather than
/// duplicating the pattern list.
///
/// A finding here does not mean the secret is still live — it may already have been rotated — but
/// the historical exposure itself is permanent: anyone who cloned or forked the repository before
/// it was removed still has it, and it usually survives in the provider's own reflogs. The
/// remediation is always "rotate the credential," never just "remove the commit."
/// Commits walked per scan, to bound how long one run takes.
const MAX_COMMITS: u32 = 200;

/// Most findings kept, mirroring the other scanners' caps.
const MAX_STORED: usize = 50;

#[derive(Serialize)]
pub struct Finding {
    pub category: &'static str,
    pub severity: &'static str,
    pub title: &'static str,
    pub detail: &'static str,
    pub evidence: String,
    pub remediation: String,
    pub rule: &'static str,
    pub file: Option<String>,
    pub line: usize,
    pub commit_sha: String,
    pub commit_message: String,
    pub commit_author: Option<String>,
    pub commit_date: Option<String>,
}

pub struct ScanResult {
    pub commits_scanned_count: usize,
    pub findings: Vec<Finding>,
    pub critical_count: i32,
    pub high_count: i32,
}

/// Scans a GitHub-connected repository's recent commit history for secrets that were added and
/// later removed.
pub async fn scan(installation_id: &str, full_name: &str) -> laravel::Result<ScanResult> {
    let commits = github_app_client::recent_commits(installation_id, full_name, MAX_COMMITS).await?;

    // The API returns newest-first; walk oldest-first so the dedupe step below keeps the commit
    // where a leak actually began, not wherever it was last touched.
    let mut findings = Vec::new();

    for commit in commits.iter().rev() {
        let diff = github_app_client::commit_diff(installation_id, full_name, &commit.sha).await?;

        for finding in repo_scanner::analyze_diff(&diff) {
            if !finding.rule.starts_with("secret-") {
                continue;
            }

            let short_sha = commit.sha.chars().take(12).collect::<String>();

            findings.push(Finding {
                category: "secret_history",
                severity: finding.severity,
                title: finding.title,
                detail: finding.detail,
                evidence: finding.evidence,
                remediation: format!(
                    "Rotate this credential immediately — removing the commit does not undo the exposure, since anyone who already cloned or forked the repository still has it. {}",
                    finding.remediation
                ),
                rule: finding.rule,
                file: finding.file,
                line: finding.line,
                commit_sha: short_sha,
                commit_message: commit.message.clone(),
                commit_author: commit.author.clone(),
                commit_date: commit.date.clone(),
            });
        }
    }

    let findings = deduplicated(findings);

    let mut critical_count = 0;
    let mut high_count = 0;

    for finding in &findings {
        match finding.severity {
            "critical" => critical_count += 1,
            "high" => high_count += 1,
            _ => {}
        }
    }

    let mut findings = findings;
    findings.truncate(MAX_STORED);

    Ok(ScanResult {
        commits_scanned_count: commits.len(),
        findings,
        critical_count,
        high_count,
    })
}

/// The same secret often reappears across several commits (added, then a follow-up commit fixing
/// something adjacent). Only the earliest occurrence of a given file+rule+evidence combination is
/// kept, since that's the commit where the exposure actually began.
fn deduplicated(findings: Vec<Finding>) -> Vec<Finding> {
    let mut seen: HashSet<String> = HashSet::new();
    let mut unique = Vec::new();

    for finding in findings {
        let key = format!(
            "{}|{}|{}",
            finding.file.as_deref().unwrap_or(""),
            finding.rule,
            finding.evidence
        );

        if seen.insert(key) {
            unique.push(finding);
        }
    }

    unique
}
