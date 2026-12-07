use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::{ConnectedRepository, Project, SupplyChainScan};
use crate::support::findings_engine::{self, RawFinding};
use crate::support::{notification_service, sbom_analysis, scanner_tools, supply_chain_scanner};

#[derive(Queueable)]
pub struct RunSupplyChainScan {
    pub scan: SupplyChainScan,
}

#[job(name = "repositories.run_supply_chain_scan", timeout = 15.minutes())]
impl RunSupplyChainScan {
    async fn handle(self) -> laravel::Result<()> {
        let mut scan = self.scan;

        update!(scan {
            status: "running".to_string()
        })
        .await?;

        let result = run(&scan).await;

        match result {
            Ok((packages, manifests, vulnerabilities, tool_findings, sbom)) => {
                let counts = count_by_severity(&vulnerabilities);
                let vulnerable_packages_count = vulnerabilities
                    .iter()
                    .map(|v| format!("{}|{}|{}", v.ecosystem, v.package, v.version))
                    .collect::<std::collections::HashSet<_>>()
                    .len() as i32;

                let mut raw: Vec<RawFinding> = vulnerabilities
                    .iter()
                    .map(|vulnerability| RawFinding {
                        category: "dependency".to_string(),
                        severity: vulnerability.severity.clone(),
                        title: format!("{} in {}", vulnerability.id, vulnerability.package),
                        detail: vulnerability.summary.clone(),
                        evidence: Some(format!(
                            "{} {}@{}",
                            vulnerability.ecosystem, vulnerability.package, vulnerability.version
                        )),
                        remediation: match &vulnerability.fixed_in {
                            Some(version) => format!("Upgrade {} to {version} or later.", vulnerability.package),
                            None => format!(
                                "No fixed version is published yet for {} — track the advisory for an update.",
                                vulnerability.package
                            ),
                        },
                        rule: vulnerability.id.clone(),
                        file: Some(vulnerability.package.clone()),
                        line: None,
                        confidence: "high".to_string(),
                        cvss_score: None,
                        cvss_vector: vulnerability.cvss_vector.clone(),
                    })
                    .collect();

                raw.extend(tool_findings);

                findings_engine::reconcile(scan.project_id, scan.connected_repository_id, "supply_chain", raw).await?;

                // Read straight from Syft's own SBOM rather than re-parsing lockfiles: the real
                // direct/transitive graph and each component's license, for the dependency-tree
                // and license-compliance views.
                let dependency_graph = sbom
                    .as_deref()
                    .and_then(sbom_analysis::parse_dependency_graph)
                    .map(|graph| {
                        serde_json::json!({
                            "direct": graph.direct,
                            "dependents": graph.dependents,
                        })
                        .to_string()
                    });

                let licenses = sbom.as_deref().map(sbom_analysis::parse_licenses).unwrap_or_default();
                let license_risk_count = licenses.iter().filter(|license| license.restrictive).count() as i32;
                let licenses_json: Vec<serde_json::Value> = licenses
                    .iter()
                    .map(|license| serde_json::json!({ "package": license.package, "license": license.license, "restrictive": license.restrictive }))
                    .collect();

                update!(scan {
                    status: "completed".to_string(),
                    packages_count: packages.len() as i32,
                    vulnerable_packages_count,
                    critical_count: counts.0,
                    high_count: counts.1,
                    medium_count: counts.2,
                    low_count: counts.3,
                    license_risk_count,
                    vulnerabilities: Some(serde_json::to_string(&vulnerabilities).unwrap_or_default()),
                    manifests: Some(serde_json::to_string(&manifests).unwrap_or_default()),
                    packages: Some(serde_json::to_string(&packages).unwrap_or_default()),
                    licenses: Some(serde_json::to_string(&licenses_json).unwrap_or_default()),
                    dependency_graph,
                    sbom,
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
    /// leaves the scan stuck on "running"/"queued" forever and blocks any new scan for the repository.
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

async fn notify_failed(scan: &SupplyChainScan, error: &str) {
    let repository_name = ConnectedRepository::find(scan.connected_repository_id)
        .await
        .ok()
        .flatten()
        .map(|repository| repository.full_name)
        .unwrap_or_else(|| "a connected repository".to_string());

    notification_service::notify_scan_failed(scan.project_id, "Supply chain", &repository_name, scan.id, error).await;
}

#[allow(clippy::type_complexity)]
async fn run(
    scan: &SupplyChainScan,
) -> laravel::Result<(
    Vec<supply_chain_scanner::Package>,
    Vec<String>,
    Vec<supply_chain_scanner::Vulnerability>,
    Vec<RawFinding>,
    Option<String>,
)> {
    let repository = ConnectedRepository::find(scan.connected_repository_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The connected repository no longer exists."))?;

    if repository.provider != "github" {
        return Err(laravel::Error::msg(
            "Only GitHub repositories support dependency scanning so far.",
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

    let result = supply_chain_scanner::scan(&installation_id, &repository.full_name).await?;
    let (tool_findings, sbom) = run_external_tools(&installation_id, &repository.full_name).await;

    Ok((
        result.packages,
        result.manifests,
        result.vulnerabilities,
        tool_findings,
        sbom,
    ))
}

/// Runs OSV-Scanner, Syft and Grype against one cloned working tree, on top of the direct OSV.dev
/// API lookups above. OSV-Scanner and Grype draw on different vulnerability data and lockfile
/// parsing than the hand-written scanner and each other, so all three run; Syft's SBOM is what
/// Grype scans and what the repository's "Download SBOM" link serves. A failure in any one tool
/// is logged and treated as "nothing more from that tool," never as a reason to fail the scan.
async fn run_external_tools(installation_id: &str, full_name: &str) -> (Vec<RawFinding>, Option<String>) {
    let dir = match scanner_tools::clone_repository(installation_id, full_name).await {
        Ok(dir) => dir,
        Err(error) => {
            tracing::warn!("supply chain scan: could not clone {full_name} for external tools: {error}");
            return (Vec::new(), None);
        }
    };

    let mut findings = Vec::new();

    match scanner_tools::run_osv_scanner(&dir).await {
        Ok(found) => findings.extend(found),
        Err(error) => tracing::warn!("supply chain scan: osv-scanner failed for {full_name}: {error}"),
    }

    let sbom = match scanner_tools::run_syft(&dir).await {
        Ok(sbom) if !sbom.trim().is_empty() => {
            match scanner_tools::run_grype(&dir, &sbom).await {
                Ok(found) => findings.extend(found),
                Err(error) => tracing::warn!("supply chain scan: grype failed for {full_name}: {error}"),
            }

            Some(sbom)
        }
        Ok(_) => None,
        Err(error) => {
            tracing::warn!("supply chain scan: syft failed for {full_name}: {error}");
            None
        }
    };

    scanner_tools::cleanup(&dir).await;

    (findings, sbom)
}

fn count_by_severity(vulnerabilities: &[supply_chain_scanner::Vulnerability]) -> (i32, i32, i32, i32) {
    let mut critical = 0;
    let mut high = 0;
    let mut medium = 0;
    let mut low = 0;

    for vuln in vulnerabilities {
        match vuln.severity.as_str() {
            "critical" => critical += 1,
            "high" => high += 1,
            "medium" => medium += 1,
            _ => low += 1,
        }
    }

    (critical, high, medium, low)
}
