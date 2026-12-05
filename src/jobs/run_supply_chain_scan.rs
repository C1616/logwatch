use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::{ConnectedRepository, Project, SupplyChainScan};
use crate::support::findings_engine::{self, RawFinding};
use crate::support::supply_chain_scanner;

#[derive(Queueable)]
pub struct RunSupplyChainScan {
    pub scan: SupplyChainScan,
}

#[job(name = "repositories.run_supply_chain_scan")]
impl RunSupplyChainScan {
    async fn handle(self) -> laravel::Result<()> {
        let mut scan = self.scan;

        update!(scan { status: "running".to_string() }).await?;

        let result = run(&scan).await;

        match result {
            Ok((packages, manifests, vulnerabilities)) => {
                let counts = count_by_severity(&vulnerabilities);
                let vulnerable_packages_count = vulnerabilities
                    .iter()
                    .map(|v| format!("{}|{}|{}", v.ecosystem, v.package, v.version))
                    .collect::<std::collections::HashSet<_>>()
                    .len() as i32;

                let raw: Vec<RawFinding> = vulnerabilities
                    .iter()
                    .map(|vulnerability| RawFinding {
                        category: "dependency".to_string(),
                        severity: vulnerability.severity.clone(),
                        title: format!("{} in {}", vulnerability.id, vulnerability.package),
                        detail: vulnerability.summary.clone(),
                        evidence: Some(format!("{} {}@{}", vulnerability.ecosystem, vulnerability.package, vulnerability.version)),
                        remediation: match &vulnerability.fixed_in {
                            Some(version) => format!("Upgrade {} to {version} or later.", vulnerability.package),
                            None => format!("No fixed version is published yet for {} — track the advisory for an update.", vulnerability.package),
                        },
                        rule: vulnerability.id.clone(),
                        file: Some(vulnerability.package.clone()),
                        line: None,
                    })
                    .collect();

                findings_engine::reconcile(scan.project_id, scan.connected_repository_id, "supply_chain", raw).await?;

                update!(scan {
                    status: "completed".to_string(),
                    packages_count: packages.len() as i32,
                    vulnerable_packages_count,
                    critical_count: counts.0,
                    high_count: counts.1,
                    medium_count: counts.2,
                    low_count: counts.3,
                    vulnerabilities: Some(serde_json::to_string(&vulnerabilities).unwrap_or_default()),
                    manifests: Some(serde_json::to_string(&manifests).unwrap_or_default()),
                    packages: Some(serde_json::to_string(&packages).unwrap_or_default()),
                    error: None::<String>,
                })
                .await?;
            }
            Err(error) => {
                update!(scan { status: "failed".to_string(), error: Some(error.to_string()) }).await?;
            }
        }

        Ok(())
    }
}

#[allow(clippy::type_complexity)]
async fn run(
    scan: &SupplyChainScan,
) -> laravel::Result<(Vec<supply_chain_scanner::Package>, Vec<String>, Vec<supply_chain_scanner::Vulnerability>)> {
    let repository = ConnectedRepository::find(scan.connected_repository_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The connected repository no longer exists."))?;

    if repository.provider != "github" {
        return Err(laravel::Error::msg("Only GitHub repositories support dependency scanning so far."));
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

    Ok((result.packages, result.manifests, result.vulnerabilities))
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
