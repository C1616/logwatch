use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use serde::Deserialize;
use serde_json::{Value, json};

use crate::models::{ConnectedRepository, Project, SupplyChainScan, Team};
use crate::support::{finding_service, sbom_analysis};

fn parse_array(json: &Option<String>) -> Vec<Value> {
    json.as_deref()
        .and_then(|text| serde_json::from_str::<Value>(text).ok())
        .and_then(|value| value.as_array().cloned())
        .unwrap_or_default()
}

/// Normalises one scan's raw vulnerabilities JSON into the same generic shape the central
/// findings table uses (title/detail/evidence/remediation/rule/file), tagging each with the
/// repository and scan time, so the Scan History tab's drill-down can share the exact same row
/// component as the live Vulnerabilities tab instead of a parallel, differently-shaped one.
fn vulnerability_rows(scan: &SupplyChainScan, repository_name: &str) -> Vec<Value> {
    parse_array(&scan.vulnerabilities)
        .into_iter()
        .map(|vulnerability| {
            let id = vulnerability.get("id").and_then(Value::as_str).unwrap_or("");
            let package = vulnerability.get("package").and_then(Value::as_str).unwrap_or("");
            let version = vulnerability.get("version").and_then(Value::as_str).unwrap_or("");
            let ecosystem = vulnerability.get("ecosystem").and_then(Value::as_str).unwrap_or("");
            let fixed_in = vulnerability.get("fixed_in").and_then(Value::as_str);

            let remediation = match fixed_in {
                Some(version) => format!("Upgrade {package} to {version} or later."),
                None => format!("No fixed version is published yet for {package} — track the advisory for an update."),
            };

            json!({
                "repository": repository_name,
                "repository_id": scan.connected_repository_id,
                "severity": vulnerability.get("severity").and_then(Value::as_str).unwrap_or("low"),
                "title": format!("{id} in {package}"),
                "detail": vulnerability.get("summary").and_then(Value::as_str).unwrap_or(""),
                "evidence": format!("{ecosystem} {package}@{version}"),
                "remediation": remediation,
                "rule": id,
                "file": package,
                "line": Value::Null,
                "scanned_at": scan.created_at,
            })
        })
        .collect()
}

#[derive(Default, Deserialize)]
struct StoredDependencyGraph {
    #[serde(default)]
    direct: std::collections::HashSet<String>,
    #[serde(default)]
    dependents: HashMap<String, Vec<String>>,
}

/// Adds `is_direct`/`depended_on_by` to each vulnerability finding, read from its repository's
/// latest completed scan's SBOM-derived dependency graph — "which packages depend on the
/// vulnerable one" without re-parsing lockfiles.
fn with_dependency_info(vulnerabilities: Vec<Value>, graphs: &HashMap<i64, StoredDependencyGraph>) -> Vec<Value> {
    vulnerabilities
        .into_iter()
        .map(|mut vulnerability| {
            let repository_id = vulnerability.get("repository_id").and_then(Value::as_i64);
            let package = vulnerability.get("file").and_then(Value::as_str).map(str::to_string);

            if let (Some(repository_id), Some(package)) = (repository_id, package)
                && let Some(graph) = graphs.get(&repository_id)
            {
                let is_direct = graph.direct.contains(&package);
                let depended_on_by = graph.dependents.get(&package).cloned().unwrap_or_default();

                if let Some(object) = vulnerability.as_object_mut() {
                    object.insert("is_direct".to_string(), json!(is_direct));
                    object.insert("depended_on_by".to_string(), json!(depended_on_by));
                }
            }

            vulnerability
        })
        .collect()
}

/// A dedicated security dashboard for dependency/supply-chain scanning: current vulnerabilities
/// across every connected repository (from each repository's latest completed scan), a full scan
/// history, and the overview stats/severity breakdown the dashboard needs.
pub async fn index(team: Team, project: Project) -> laravel::Result<Page> {
    let repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .get()
        .await?;
    let repositories_by_id: HashMap<i64, &ConnectedRepository> = repositories
        .iter()
        .map(|repository| (repository.id, repository))
        .collect();

    let scans = SupplyChainScan::query()
        .filter(SupplyChainScan::project_id.eq(project.id))
        .latest(SupplyChainScan::id)
        .get()
        .await?;
    let last_scan_at = scans.iter().map(|scan| scan.created_at).max();
    let repositories_scanned = scans
        .iter()
        .map(|scan| scan.connected_repository_id)
        .collect::<std::collections::HashSet<_>>()
        .len();

    // Package/manifest inventory size isn't a finding-level concern, so it's still aggregated
    // from each repository's latest completed scan; vulnerability findings themselves come from
    // the persistent findings table, same as Code Scans.
    let mut vulnerable_packages_count = 0i64;
    let mut packages_count = 0i64;
    let mut license_risk_count = 0i64;
    let mut licenses: Vec<Value> = Vec::new();
    let mut dependency_graphs: HashMap<i64, StoredDependencyGraph> = HashMap::new();
    let mut seen_repo_scan: std::collections::HashSet<i64> = std::collections::HashSet::new();

    for scan in &scans {
        if scan.status != "completed" || !seen_repo_scan.insert(scan.connected_repository_id) {
            continue;
        }

        vulnerable_packages_count += i64::from(scan.vulnerable_packages_count);
        packages_count += i64::from(scan.packages_count);
        license_risk_count += i64::from(scan.license_risk_count);
        licenses.extend(parse_array(&scan.licenses));

        if let Some(graph) = scan
            .dependency_graph
            .as_deref()
            .and_then(|text| serde_json::from_str(text).ok())
        {
            dependency_graphs.insert(scan.connected_repository_id, graph);
        }
    }

    let vulnerabilities = finding_service::for_project(project.id, "supply_chain").await?;
    let overview_counts = finding_service::open_severity_counts(&vulnerabilities);
    let vulnerabilities = with_dependency_info(vulnerabilities, &dependency_graphs);
    let team_members = finding_service::team_members_json(&team).await?;

    // Grouping by repository (preserving the already-newest-first order within each group) finds
    // each scan's immediate predecessor for the same repository, to diff their SBOMs against.
    let mut by_repository: HashMap<i64, Vec<&SupplyChainScan>> = HashMap::new();
    for scan in &scans {
        by_repository
            .entry(scan.connected_repository_id)
            .or_default()
            .push(scan);
    }

    let scan_history: Vec<Value> = scans
        .iter()
        .map(|scan| {
            let repository_name = repositories_by_id
                .get(&scan.connected_repository_id)
                .map(|repository| repository.full_name.clone())
                .unwrap_or_default();

            let sbom_diff = scan.sbom.as_deref().and_then(|current| {
                let siblings = by_repository.get(&scan.connected_repository_id)?;
                let position = siblings.iter().position(|sibling| sibling.id == scan.id)?;
                let previous = siblings[position + 1..]
                    .iter()
                    .find_map(|sibling| sibling.sbom.as_deref())?;
                let diff = sbom_analysis::diff_sboms(previous, current)?;

                Some(json!({ "added": diff.added, "removed": diff.removed, "updated": diff.updated }))
            });

            json!({
                "id": scan.id,
                "repository": repository_name,
                "repository_id": scan.connected_repository_id,
                "status": scan.status,
                "triggered_by": scan.triggered_by,
                "critical": scan.critical_count,
                "high": scan.high_count,
                "medium": scan.medium_count,
                "low": scan.low_count,
                "packages_count": scan.packages_count,
                "vulnerable_packages_count": scan.vulnerable_packages_count,
                "error": scan.error,
                "created_at": scan.created_at,
                "vulnerabilities": vulnerability_rows(scan, &repository_name),
                "sbom_diff": sbom_diff,
            })
        })
        .collect();

    let repository_options: Vec<Value> = repositories
        .iter()
        .map(|repository| json!({ "id": repository.id, "full_name": repository.full_name }))
        .collect();

    Ok(inertia::render(
        "projects/supply-chain/index",
        props! {
            overview => json!({
                "total_vulnerabilities": overview_counts.get("total"),
                "critical": overview_counts.get("critical"),
                "high": overview_counts.get("high"),
                "medium": overview_counts.get("medium"),
                "low": overview_counts.get("low"),
                "vulnerable_packages_count": vulnerable_packages_count,
                "packages_count": packages_count,
                "repositories_scanned": repositories_scanned,
                "repositories_connected": repositories.len(),
                "last_scan_at": last_scan_at,
                "license_risk_count": license_risk_count,
            }),
            vulnerabilities,
            licenses,
            scans => scan_history,
            repositories => repository_options,
            team_members,
        },
    ))
}
