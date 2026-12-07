use std::collections::HashSet;

use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::{ConnectedRepository, Project, RepoScan};
use crate::support::findings_engine::RawFinding;
use crate::support::{findings_engine, notification_service, repo_scanner, rule_exceptions, scanner_tools};

#[derive(Queueable)]
pub struct RunRepoScan {
    pub scan: RepoScan,
}

#[job(name = "repositories.run_repo_scan", timeout = 15.minutes())]
impl RunRepoScan {
    async fn handle(self) -> laravel::Result<()> {
        let mut scan = self.scan;

        update!(scan {
            status: "running".to_string(),
            error: None::<String>
        })
        .await?;

        match run(&scan).await {
            Ok((result, tool_findings)) => {
                let mut raw: Vec<RawFinding> = result
                    .findings
                    .iter()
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

                raw.extend(tool_findings);

                findings_engine::reconcile(scan.project_id, scan.connected_repository_id, "code_scan", raw).await?;

                update!(scan {
                    status: "completed".to_string(),
                    files_scanned_count: result.files_scanned_count as i32,
                    critical_count: result.critical_count,
                    high_count: result.high_count,
                    medium_count: result.medium_count,
                    low_count: result.low_count,
                    findings: Some(serde_json::to_string(&result.findings).unwrap_or_default()),
                    error: None::<String>,
                })
                .await?;
            }
            Err(error) => {
                update!(scan {
                    status: "failed".to_string(),
                    error: Some(error.to_string())
                })
                .await?;
                notify_failed(&scan, &error.to_string()).await;
            }
        }

        Ok(())
    }

    /// Runs once the job has failed for good — including a hard `timeout` kill, which otherwise
    /// leaves the scan stuck on "running" forever (the `handle` body above never reaches its own
    /// `Err` branch when the whole future is aborted) and blocks any new scan for the repository.
    async fn failed(self, error: &laravel::Error) {
        let mut scan = self.scan;
        let _ = update!(scan {
            status: "failed".to_string(),
            error: Some(error.to_string())
        })
        .await;
        notify_failed(&scan, &error.to_string()).await;
    }
}

async fn notify_failed(scan: &RepoScan, error: &str) {
    let repository_name = ConnectedRepository::find(scan.connected_repository_id)
        .await
        .ok()
        .flatten()
        .map(|repository| repository.full_name)
        .unwrap_or_else(|| "a connected repository".to_string());

    notification_service::notify_scan_failed(scan.project_id, "Code", &repository_name, scan.id, error).await;
}

#[allow(clippy::type_complexity)]
async fn run(scan: &RepoScan) -> laravel::Result<(repo_scanner::ScanResult, Vec<RawFinding>)> {
    let repository = ConnectedRepository::find(scan.connected_repository_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The connected repository no longer exists."))?;

    if repository.provider != "github" {
        return Err(laravel::Error::msg(
            "Only GitHub repositories support code scanning so far.",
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

    let mut result = repo_scanner::scan(&installation_id, &repository.full_name).await?;

    let excluded = rule_exceptions::active_rules(repository.id).await?;
    if !excluded.is_empty() {
        rule_exceptions::filter(&mut result.findings, &excluded);

        let (critical, high, medium, low) = repo_scanner::count_by_severity(&result.findings);
        result.critical_count = critical;
        result.high_count = high;
        result.medium_count = medium;
        result.low_count = low;
    }

    let tool_findings = run_external_tools(&installation_id, &repository, &excluded).await;

    Ok((result, tool_findings))
}

/// Runs Semgrep and Gitleaks against an actual cloned working tree, on top of the native
/// pattern-based scanner above. A failure here (clone failed, a tool isn't installed, it timed
/// out) is logged and treated as "no additional findings" rather than failing the whole code
/// scan — the native scanner's result always stands on its own regardless.
async fn run_external_tools(
    installation_id: &str,
    repository: &ConnectedRepository,
    excluded: &HashSet<String>,
) -> Vec<RawFinding> {
    let dir = match scanner_tools::clone_repository(installation_id, &repository.full_name).await {
        Ok(dir) => dir,
        Err(error) => {
            tracing::warn!(
                "code scan: could not clone {} for external tools: {error}",
                repository.full_name
            );
            return Vec::new();
        }
    };

    let mut findings = Vec::new();

    match scanner_tools::run_semgrep(&dir).await {
        Ok(mut found) => findings.append(&mut found),
        Err(error) => tracing::warn!("code scan: semgrep failed for {}: {error}", repository.full_name),
    }

    match scanner_tools::run_gitleaks(&dir).await {
        Ok(mut found) => findings.append(&mut found),
        Err(error) => tracing::warn!("code scan: gitleaks failed for {}: {error}", repository.full_name),
    }

    scanner_tools::cleanup(&dir).await;

    if !excluded.is_empty() {
        findings.retain(|finding| !excluded.contains(&finding.rule));
    }

    findings
}
