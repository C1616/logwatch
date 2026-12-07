use serde::Serialize;
use serde_json::Value;

use crate::models::{ConnectedRepository, PrReview, Project, RepoScan, SupplyChainScan};
use crate::support::security_metrics::{self, Security};

/// Most findings shown in the dashboard's recent-activity feed.
const MAX_RECENT_FINDINGS: usize = 10;

#[derive(Default, Serialize)]
pub struct SeverityCounts {
    pub critical: i64,
    pub high: i64,
    pub medium: i64,
    pub low: i64,
}

impl SeverityCounts {
    fn add(&mut self, severity: &str) {
        match severity {
            "critical" => self.critical += 1,
            "high" => self.high += 1,
            "medium" => self.medium += 1,
            _ => self.low += 1,
        }
    }

    fn add_counts(&mut self, critical: i32, high: i32, medium: i32, low: i32) {
        self.critical += critical as i64;
        self.high += high as i64;
        self.medium += medium as i64;
        self.low += low as i64;
    }

    pub fn total(&self) -> i64 {
        self.critical + self.high + self.medium + self.low
    }
}

#[derive(Serialize)]
pub struct Finding {
    pub source: &'static str,
    pub repository: String,
    pub severity: String,
    pub title: String,
    pub detail: String,
    pub occurred_at: Option<laravel::time::Timestamp>,
}

pub struct SecurityDashboard {
    pub security: Security,
    pub repositories_count: i64,
    pub scans_run: i64,
    pub prs_reviewed: i64,
    pub severity_counts: SeverityCounts,
    pub recent_findings: Vec<Finding>,
}

fn parse_findings(json: &Option<String>) -> Vec<Value> {
    json.as_deref()
        .and_then(|text| serde_json::from_str::<Value>(text).ok())
        .and_then(|value| value.as_array().cloned())
        .unwrap_or_default()
}

/// Everything the project's security dashboard shows: a rollup of the latest scan of each kind
/// across every connected repository, plus a merged recent-activity feed.
///
/// Built entirely from Code Scans, Supply Chain Scans and PR Reviews — the only scan types this
/// port has so far. Pentest, Attack Surface, Threat Monitoring and Firewall aren't built yet, so
/// they contribute nothing here.
pub async fn for_project(project: &Project) -> laravel::Result<SecurityDashboard> {
    let security = security_metrics::for_project(project).await?;

    let repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .get()
        .await?;

    let mut severity_counts = SeverityCounts::default();
    let mut scans_run = 0i64;
    let mut recent: Vec<Finding> = Vec::new();

    for repository in &repositories {
        let code_scan = RepoScan::query()
            .filter(RepoScan::connected_repository_id.eq(repository.id) & RepoScan::status.eq("completed"))
            .latest(RepoScan::id)
            .first()
            .await?;

        if let Some(scan) = &code_scan {
            scans_run += 1;
            severity_counts.add_counts(scan.critical_count, scan.high_count, scan.medium_count, scan.low_count);

            for finding in parse_findings(&scan.findings) {
                recent.push(Finding {
                    source: "Code Scan",
                    repository: repository.full_name.clone(),
                    severity: finding
                        .get("severity")
                        .and_then(Value::as_str)
                        .unwrap_or("low")
                        .to_string(),
                    title: finding
                        .get("title")
                        .and_then(Value::as_str)
                        .unwrap_or("Finding")
                        .to_string(),
                    detail: finding
                        .get("detail")
                        .and_then(Value::as_str)
                        .unwrap_or_default()
                        .to_string(),
                    occurred_at: Some(scan.created_at),
                });
            }
        }

        let supply_chain_scan = SupplyChainScan::query()
            .filter(
                SupplyChainScan::connected_repository_id.eq(repository.id) & SupplyChainScan::status.eq("completed"),
            )
            .latest(SupplyChainScan::id)
            .first()
            .await?;

        if let Some(scan) = &supply_chain_scan {
            scans_run += 1;
            severity_counts.add_counts(scan.critical_count, scan.high_count, scan.medium_count, scan.low_count);

            for vulnerability in parse_findings(&scan.vulnerabilities) {
                let package = vulnerability
                    .get("package")
                    .and_then(Value::as_str)
                    .unwrap_or("a dependency");
                let version = vulnerability.get("version").and_then(Value::as_str).unwrap_or("");

                recent.push(Finding {
                    source: "Supply Chain",
                    repository: repository.full_name.clone(),
                    severity: vulnerability
                        .get("severity")
                        .and_then(Value::as_str)
                        .unwrap_or("low")
                        .to_string(),
                    title: format!("{package} {version}"),
                    detail: vulnerability
                        .get("summary")
                        .and_then(Value::as_str)
                        .unwrap_or_default()
                        .to_string(),
                    occurred_at: Some(scan.created_at),
                });
            }
        }
    }

    let repositories_by_id: std::collections::HashMap<i64, &ConnectedRepository> = repositories
        .iter()
        .map(|repository| (repository.id, repository))
        .collect();

    let pr_reviews = PrReview::query()
        .filter(PrReview::project_id.eq(project.id) & PrReview::status.eq("completed"))
        .get()
        .await?;

    let prs_reviewed = pr_reviews.len() as i64;
    scans_run += prs_reviewed;

    for review in &pr_reviews {
        let repository_name = repositories_by_id
            .get(&review.connected_repository_id)
            .map(|repository| repository.full_name.clone())
            .unwrap_or_else(|| review.title.clone());

        for finding in parse_findings(&review.findings) {
            let severity = finding
                .get("severity")
                .and_then(Value::as_str)
                .unwrap_or("low")
                .to_string();
            severity_counts.add(&severity);

            recent.push(Finding {
                source: "PR Review",
                repository: repository_name.clone(),
                severity,
                title: finding
                    .get("title")
                    .and_then(Value::as_str)
                    .unwrap_or("Finding")
                    .to_string(),
                detail: finding
                    .get("detail")
                    .and_then(Value::as_str)
                    .unwrap_or_default()
                    .to_string(),
                occurred_at: Some(review.created_at),
            });
        }
    }

    recent.sort_by_key(|a| std::cmp::Reverse(a.occurred_at));
    recent.truncate(MAX_RECENT_FINDINGS);

    Ok(SecurityDashboard {
        security,
        repositories_count: repositories.len() as i64,
        scans_run,
        prs_reviewed,
        severity_counts,
        recent_findings: recent,
    })
}
