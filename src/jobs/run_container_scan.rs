use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::{ConnectedRepository, ContainerScan, Project};
use crate::support::dockerfile_scanner;
use crate::support::findings_engine::{self, RawFinding};
use crate::support::{notification_service, scanner_tools};

#[derive(Queueable)]
pub struct RunContainerScan {
    pub scan: ContainerScan,
}

#[job(name = "repositories.run_container_scan", timeout = 15.minutes())]
impl RunContainerScan {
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
                        category: "container".to_string(),
                        severity: finding.severity.to_string(),
                        title: finding.title.to_string(),
                        detail: finding.detail.clone(),
                        evidence: Some(finding.evidence.clone()),
                        remediation: finding.remediation.to_string(),
                        rule: finding.title.to_string(),
                        file: Some(finding.file.clone()),
                        line: Some(finding.line as i32),
                        confidence: "high".to_string(),
                        cvss_score: None,
                        cvss_vector: None,
                    })
                    .collect();

                raw.extend(tool_findings);

                findings_engine::reconcile(scan.project_id, scan.connected_repository_id, "container_scan", raw)
                    .await?;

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
    /// leaves the scan stuck on "running" forever and blocks any new scan for the repository.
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

async fn notify_failed(scan: &ContainerScan, error: &str) {
    let repository_name = ConnectedRepository::find(scan.connected_repository_id)
        .await
        .ok()
        .flatten()
        .map(|repository| repository.full_name)
        .unwrap_or_else(|| "a connected repository".to_string());

    notification_service::notify_scan_failed(scan.project_id, "Container", &repository_name, scan.id, error).await;
}

async fn run(scan: &ContainerScan) -> laravel::Result<(dockerfile_scanner::ScanResult, Vec<RawFinding>)> {
    let repository = ConnectedRepository::find(scan.connected_repository_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The connected repository no longer exists."))?;

    if repository.provider != "github" {
        return Err(laravel::Error::msg(
            "Only GitHub repositories support container scanning so far.",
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

    let result = dockerfile_scanner::scan(&installation_id, &repository.full_name).await?;
    let tool_findings = run_trivy(&installation_id, &repository.full_name).await;

    Ok((result, tool_findings))
}

/// Runs Trivy's static configuration checker against a cloned working tree, on top of the native
/// Dockerfile pattern checks above — it also recognizes Kubernetes manifests and Terraform, and
/// catches misconfigurations the hand-written rule list doesn't. A failure is logged and treated
/// as "no additional findings," never as a reason to fail the scan.
async fn run_trivy(installation_id: &str, full_name: &str) -> Vec<RawFinding> {
    let dir = match scanner_tools::clone_repository(installation_id, full_name).await {
        Ok(dir) => dir,
        Err(error) => {
            tracing::warn!("container scan: could not clone {full_name} for trivy: {error}");
            return Vec::new();
        }
    };

    let findings = match scanner_tools::run_trivy_config(&dir).await {
        Ok(findings) => findings,
        Err(error) => {
            tracing::warn!("container scan: trivy failed for {full_name}: {error}");
            Vec::new()
        }
    };

    scanner_tools::cleanup(&dir).await;

    findings
}
