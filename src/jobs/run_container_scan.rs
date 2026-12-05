use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::{ConnectedRepository, ContainerScan, Project};
use crate::support::dockerfile_scanner;
use crate::support::findings_engine::{self, RawFinding};

#[derive(Queueable)]
pub struct RunContainerScan {
    pub scan: ContainerScan,
}

#[job(name = "repositories.run_container_scan")]
impl RunContainerScan {
    async fn handle(self) -> laravel::Result<()> {
        let mut scan = self.scan;

        update!(scan { status: "running".to_string(), error: None::<String> }).await?;

        match run(&scan).await {
            Ok(result) => {
                let raw: Vec<RawFinding> = result
                    .findings
                    .iter()
                    .map(|finding| RawFinding {
                        category: "container".to_string(),
                        severity: finding.severity.to_string(),
                        title: finding.title.to_string(),
                        detail: finding.detail.clone(),
                        evidence: Some(finding.evidence.clone()),
                        remediation: finding.remediation.to_string(),
                        rule: finding.title.to_string(),
                        file: Some(finding.file.clone()),
                        line: Some(finding.line as i32),
                    })
                    .collect();

                findings_engine::reconcile(scan.project_id, scan.connected_repository_id, "container_scan", raw).await?;

                update!(scan {
                    status: "completed".to_string(),
                    dockerfiles_scanned_count: result.dockerfiles_scanned_count as i32,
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
                update!(scan { status: "failed".to_string(), error: Some(error.to_string()) }).await?;
            }
        }

        Ok(())
    }
}

async fn run(scan: &ContainerScan) -> laravel::Result<dockerfile_scanner::ScanResult> {
    let repository = ConnectedRepository::find(scan.connected_repository_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The connected repository no longer exists."))?;

    if repository.provider != "github" {
        return Err(laravel::Error::msg("Only GitHub repositories support container scanning so far."));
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

    dockerfile_scanner::scan(&installation_id, &repository.full_name).await
}
