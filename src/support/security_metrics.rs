use serde::Serialize;
use serde_json::Value;

use crate::models::{ConnectedRepository, Issue, PrReview, Project, SupplyChainScan};

fn severity_penalty(severity: &str) -> i64 {
    match severity {
        "critical" => 20,
        "high" => 8,
        "medium" => 3,
        "low" => 1,
        _ => 0,
    }
}

#[derive(Serialize)]
pub struct Security {
    pub security_score: i64,
    pub open_issues: i64,
    pub issues_found: i64,
    pub fix_rate: i64,
    pub prs_reviewed: i64,
    pub pentests: i64,
    pub has_data: bool,
}

/// A rough security score for the project.
///
/// Penalises open findings from supply-chain scans and completed PR reviews (pentest scanning
/// isn't ported yet, so `pentests` always reads as zero for now).
pub async fn for_project(project: &Project) -> laravel::Result<Security> {
    let repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .get()
        .await?;

    let mut penalty = 0i64;
    let mut supply_chain_vulnerability_count = 0i64;

    for repository in &repositories {
        let scan = SupplyChainScan::query()
            .filter(SupplyChainScan::connected_repository_id.eq(repository.id))
            .latest(SupplyChainScan::id)
            .first()
            .await?;

        let Some(scan) = scan else { continue };

        let vulnerabilities = scan
            .vulnerabilities
            .as_deref()
            .and_then(|text| serde_json::from_str::<Value>(text).ok())
            .and_then(|value| value.as_array().cloned())
            .unwrap_or_default();

        for vulnerability in &vulnerabilities {
            let severity = vulnerability.get("severity").and_then(Value::as_str).unwrap_or("");
            penalty += severity_penalty(severity);
        }

        supply_chain_vulnerability_count += vulnerabilities.len() as i64;
    }

    let prs_reviewed = PrReview::query()
        .filter(PrReview::project_id.eq(project.id) & PrReview::status.eq("completed"))
        .get()
        .await?;

    let pr_findings_count: i64 = prs_reviewed
        .iter()
        .map(|review| {
            review
                .findings
                .as_deref()
                .and_then(|text| serde_json::from_str::<Value>(text).ok())
                .and_then(|value| value.as_array().map(Vec::len))
                .unwrap_or(0) as i64
        })
        .sum();

    for review in &prs_reviewed {
        let findings = review
            .findings
            .as_deref()
            .and_then(|text| serde_json::from_str::<Value>(text).ok())
            .and_then(|value| value.as_array().cloned())
            .unwrap_or_default();

        for finding in &findings {
            let severity = finding.get("severity").and_then(Value::as_str).unwrap_or("");
            penalty += severity_penalty(severity);
        }
    }

    let prs_reviewed_count = prs_reviewed.len() as i64;
    let issues_found = pr_findings_count + supply_chain_vulnerability_count;

    let total_issues = Issue::query().filter(Issue::project_id.eq(project.id)).count().await? as i64;
    let open_issues = Issue::query()
        .filter(Issue::project_id.eq(project.id) & Issue::status.eq("open"))
        .count()
        .await? as i64;
    let resolved_issues = Issue::query()
        .filter(Issue::project_id.eq(project.id) & Issue::status.eq("resolved"))
        .count()
        .await? as i64;
    let fix_rate = if total_issues > 0 {
        ((resolved_issues as f64 / total_issues as f64) * 100.0).round() as i64
    } else {
        0
    };

    Ok(Security {
        security_score: (100 - penalty).max(0),
        open_issues,
        issues_found,
        fix_rate,
        prs_reviewed: prs_reviewed_count,
        pentests: 0,
        has_data: prs_reviewed_count > 0 || total_issues > 0,
    })
}
