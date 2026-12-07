use laravel::model::update;
use laravel::queue::{Queueable, job};
use serde_json::json;

use crate::models::{ConnectedRepository, PrReview, Project, Team};
use crate::support::findings_engine::{self, RawFinding};
use crate::support::notification_service::{self, NotifyInput};
use crate::support::pr_reviewer;

#[derive(Queueable)]
pub struct RunPrReview {
    pub review: PrReview,
}

#[job(name = "repositories.run_pr_review", timeout = 15.minutes())]
impl RunPrReview {
    async fn handle(self) -> laravel::Result<()> {
        let mut review = self.review;

        update!(review {
            status: "running".to_string(),
            error: None::<String>
        })
        .await?;

        match run(&review).await {
            Ok(result) => {
                // Shares the "code_scan" source so a vulnerability a PR introduces and a later
                // full repository scan both see is the same persistent finding, not two —
                // whichever runs next just reconfirms it rather than duplicating it. Only
                // findings this PR actually introduces are linked; nearby context findings are
                // informational-only and already exist against the repository's last full scan,
                // so linking them again here would just be noise.
                let mut raw: Vec<RawFinding> = result
                    .findings
                    .iter()
                    .filter(|finding| finding.introduced)
                    .map(|finding| RawFinding {
                        category: finding.category.to_string(),
                        severity: finding.severity.to_string(),
                        title: finding.title.to_string(),
                        detail: finding.detail.to_string(),
                        evidence: Some(finding.evidence.clone()),
                        remediation: finding.remediation.to_string(),
                        rule: finding.rule.to_string(),
                        file: finding.file.clone(),
                        line: Some(finding.line as i32),
                        confidence: finding.confidence.to_string(),
                        cvss_score: None,
                        cvss_vector: None,
                    })
                    .collect();

                // Combines both sources into one JSON array for display on the PR Reviews page,
                // tagging the tool-found ones as introduced (they're scoped to the PR's touched
                // files already, same as the native "introduced" findings).
                let mut findings_json: Vec<serde_json::Value> = serde_json::to_value(&result.findings)
                    .ok()
                    .and_then(|value| value.as_array().cloned())
                    .unwrap_or_default();

                findings_json.extend(result.tool_findings.iter().map(|finding| {
                    json!({
                        "category": finding.category,
                        "severity": finding.severity,
                        "title": finding.title,
                        "detail": finding.detail,
                        "evidence": finding.evidence,
                        "remediation": finding.remediation,
                        "rule": finding.rule,
                        "file": finding.file,
                        "line": finding.line,
                        "introduced": true,
                    })
                }));

                // OSV-Scanner findings belong with Supply Chain Scans, not Code Scans — everything
                // else from the tool run (Semgrep, Gitleaks) joins the native code-scan findings.
                let (supply_chain_raw, code_scan_raw): (Vec<RawFinding>, Vec<RawFinding>) = result
                    .tool_findings
                    .into_iter()
                    .partition(|finding| finding.category == "dependency");

                raw.extend(code_scan_raw);

                if !raw.is_empty() {
                    findings_engine::record_partial(
                        review.project_id,
                        review.connected_repository_id,
                        "code_scan",
                        &raw,
                    )
                    .await?;
                }

                if !supply_chain_raw.is_empty() {
                    findings_engine::record_partial(
                        review.project_id,
                        review.connected_repository_id,
                        "supply_chain",
                        &supply_chain_raw,
                    )
                    .await?;
                }

                let check_conclusion = result.check_conclusion.clone();
                let risk_level = result.risk_level.clone();

                update!(review {
                    status: "completed".to_string(),
                    risk_level: Some(result.risk_level),
                    summary: Some(result.summary),
                    findings: Some(serde_json::to_string(&findings_json).unwrap_or_default()),
                    comment_posted: result.comment_posted,
                    comment_id: result.comment_id,
                    check_run_id: result.check_run_id,
                    check_conclusion: result.check_conclusion,
                })
                .await?;

                if check_conclusion.as_deref() == Some("failure")
                    && let Some(project) = Project::find(review.project_id).await?
                    && let Some(team) = Team::find(project.team_id).await?
                {
                    let url = format!(
                        "{}/{}/{}/pr-reviews",
                        laravel::config().app.url,
                        team.slug,
                        project.slug
                    );

                    let _ = notification_service::notify_team(
                        &project,
                        NotifyInput {
                            kind: "pr_review_failed",
                            severity: Some(risk_level.as_str()),
                            title: format!("PR #{} security review failed", review.pr_number),
                            body: format!("{} introduced a security vulnerability and failed Logwatch's security review. Merging is blocked until it's fixed.", review.title),
                            url: Some(url),
                            related_type: Some("pr_review"),
                            related_id: Some(review.id),
                        },
                    )
                    .await;
                }
            }
            Err(error) => {
                update!(review {
                    status: "failed".to_string(),
                    error: Some(error.to_string())
                })
                .await?;
            }
        }

        Ok(())
    }

    /// Runs once the job has failed for good — including a hard `timeout` kill, which otherwise
    /// leaves the review stuck on "running" forever and blocks any new review for the same PR.
    async fn failed(self, error: &laravel::Error) {
        let mut review = self.review;
        let _ = update!(review {
            status: "failed".to_string(),
            error: Some(error.to_string())
        })
        .await;
    }
}

async fn run(review: &PrReview) -> laravel::Result<pr_reviewer::ReviewResult> {
    let repository = ConnectedRepository::find(review.connected_repository_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The connected repository no longer exists."))?;

    if repository.provider != "github" {
        return Err(laravel::Error::msg(
            "Only GitHub repositories support PR reviews so far.",
        ));
    }

    let project = Project::find(repository.project_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The project no longer exists."))?;

    let installation_id = project
        .settings_value()
        .get("github")
        .and_then(|github| github.get("installation_id"))
        .and_then(|value| value.as_str())
        .map(str::to_string)
        .ok_or_else(|| laravel::Error::msg("GitHub is not connected for this project."))?;

    // An earlier push to this same PR may already have a comment — edit it in place rather than
    // posting a new one on every push.
    let previous_comment_id: Option<i64> = PrReview::query()
        .filter(
            PrReview::connected_repository_id.eq(repository.id)
                & PrReview::pr_number.eq(review.pr_number)
                & PrReview::id.lt(review.id)
                & PrReview::comment_id.is_not_null(),
        )
        .latest(PrReview::id)
        .limit(1)
        .pluck(PrReview::comment_id)
        .await?
        .into_iter()
        .next()
        .flatten();

    pr_reviewer::review(
        &installation_id,
        &repository,
        review.pr_number,
        &review.head_sha,
        previous_comment_id,
    )
    .await
}
