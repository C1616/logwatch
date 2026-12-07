use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use serde_json::{Value, json};

use crate::models::{ConnectedRepository, Project, RepoScan, Team};
use crate::support::finding_service;

fn parse_findings(json: &Option<String>) -> Vec<Value> {
    json.as_deref()
        .and_then(|text| serde_json::from_str::<Value>(text).ok())
        .and_then(|value| value.as_array().cloned())
        .unwrap_or_default()
}

/// Normalises one scan's raw findings JSON into the shape the frontend renders, tagging each with
/// the repository and scan time so a flattened, cross-repository list (or a single scan's own
/// drill-down list) can share the same row component.
fn finding_rows(scan: &RepoScan, repository_name: &str) -> Vec<Value> {
    parse_findings(&scan.findings)
        .into_iter()
        .map(|finding| {
            json!({
                "repository": repository_name,
                "repository_id": scan.connected_repository_id,
                "severity": finding.get("severity").and_then(Value::as_str).unwrap_or("low"),
                "title": finding.get("title").and_then(Value::as_str).unwrap_or("Finding"),
                "detail": finding.get("detail").and_then(Value::as_str).unwrap_or(""),
                "evidence": finding.get("evidence").and_then(Value::as_str).unwrap_or(""),
                "remediation": finding.get("remediation").and_then(Value::as_str).unwrap_or(""),
                "rule": finding.get("rule").and_then(Value::as_str).unwrap_or(""),
                "file": finding.get("file"),
                "line": finding.get("line"),
                "scanned_at": scan.created_at,
            })
        })
        .collect()
}

/// A dedicated security dashboard for static code analysis: current findings across every
/// connected repository (from each repository's latest completed scan), a full scan history, and
/// the overview stats/severity breakdown the dashboard needs.
pub async fn index(team: Team, project: Project) -> laravel::Result<Page> {
    let repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .get()
        .await?;
    let repositories_by_id: HashMap<i64, &ConnectedRepository> = repositories
        .iter()
        .map(|repository| (repository.id, repository))
        .collect();

    let scans = RepoScan::query()
        .filter(RepoScan::project_id.eq(project.id))
        .latest(RepoScan::id)
        .get()
        .await?;
    let last_scan_at = scans.iter().map(|scan| scan.created_at).max();
    let repositories_scanned = scans
        .iter()
        .map(|scan| scan.connected_repository_id)
        .collect::<std::collections::HashSet<_>>()
        .len();

    // The persistent findings table — shared with PR Reviews, so a vulnerability either one
    // detects first is the same finding either way — is the source of truth for "what's
    // currently wrong," with its own lifecycle (open/confirmed/fixed/accepted/false positive).
    // The Scan History tab below still reads each scan's own historical JSON, unchanged.
    //
    // CodeQL keeps its own separate source/table (`codeql_scans` — see `run_codeql_scan`) so its
    // reconcile-and-close-missing lifecycle never gets tangled with this native/Semgrep/Gitleaks
    // "code_scan" run, but its findings still belong on the same page: both are code-level
    // security analysis, just from a 5th, independently-scheduled scanner.
    let mut findings = finding_service::for_project(project.id, "code_scan").await?;
    findings.extend(finding_service::for_project(project.id, "codeql").await?);
    findings.sort_by(|a, b| {
        b.get("last_seen_at")
            .and_then(Value::as_str)
            .cmp(&a.get("last_seen_at").and_then(Value::as_str))
    });
    let overview_counts = finding_service::open_severity_counts(&findings);
    let team_members = finding_service::team_members_json(&team).await?;

    let scan_history: Vec<Value> = scans
        .iter()
        .map(|scan| {
            let repository_name = repositories_by_id
                .get(&scan.connected_repository_id)
                .map(|repository| repository.full_name.clone())
                .unwrap_or_default();

            json!({
                "id": scan.id,
                "repository": repository_name,
                "repository_id": scan.connected_repository_id,
                "status": scan.status,
                "critical": scan.critical_count,
                "high": scan.high_count,
                "medium": scan.medium_count,
                "low": scan.low_count,
                "files_scanned_count": scan.files_scanned_count,
                "error": scan.error,
                "created_at": scan.created_at,
                "findings": finding_rows(scan, &repository_name),
            })
        })
        .collect();

    let repository_options: Vec<Value> = repositories
        .iter()
        .map(|repository| json!({ "id": repository.id, "full_name": repository.full_name }))
        .collect();

    Ok(inertia::render(
        "projects/code-scans/index",
        props! {
            overview => json!({
                "total_findings": overview_counts.get("total"),
                "critical": overview_counts.get("critical"),
                "high": overview_counts.get("high"),
                "medium": overview_counts.get("medium"),
                "low": overview_counts.get("low"),
                "repositories_scanned": repositories_scanned,
                "repositories_connected": repositories.len(),
                "last_scan_at": last_scan_at,
            }),
            findings,
            scans => scan_history,
            repositories => repository_options,
            team_members,
        },
    ))
}
