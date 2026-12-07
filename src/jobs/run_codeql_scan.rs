use laravel::model::update;
use laravel::queue::{Queueable, job};

use crate::models::{CodeqlScan, ConnectedRepository, Project};
use crate::support::findings_engine::{self, RawFinding};
use crate::support::{notification_service, scanner_tools};

#[derive(Queueable)]
pub struct RunCodeqlScan {
    pub scan: CodeqlScan,
}

/// CodeQL's database-build step routinely takes longer than every other scanner here, so it gets
/// a longer job timeout than the 15 minutes the lighter tools use.
#[job(name = "repositories.run_codeql_scan", timeout = 25.minutes())]
impl RunCodeqlScan {
    async fn handle(self) -> laravel::Result<()> {
        let mut scan = self.scan;

        update!(scan {
            status: "running".to_string(),
            error: None::<String>
        })
        .await?;

        match run(&scan).await {
            Ok((language, raw)) => {
                let counts = count_by_severity(&raw);

                findings_engine::reconcile(scan.project_id, scan.connected_repository_id, "codeql", raw.clone())
                    .await?;

                update!(scan {
                    status: "completed".to_string(),
                    language: Some(language),
                    critical_count: counts.0,
                    high_count: counts.1,
                    medium_count: counts.2,
                    low_count: counts.3,
                    findings: Some(serde_json::to_string(&raw).unwrap_or_default()),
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
    /// leaves the scan stuck on "running" forever and blocks every other repository's CodeQL scan
    /// too, since only one is ever allowed to run at a time on this box (see
    /// `repository_scan_service::queue`'s global check for `Scanner::Codeql`).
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

/// A "Skipped: not enough memory" result is this box's normal, expected throttling behavior, not
/// a genuine failure worth alerting the team about — only a real error gets a notification.
async fn notify_failed(scan: &CodeqlScan, error: &str) {
    if error.starts_with("Skipped:") {
        return;
    }

    let repository_name = ConnectedRepository::find(scan.connected_repository_id)
        .await
        .ok()
        .flatten()
        .map(|repository| repository.full_name)
        .unwrap_or_else(|| "a connected repository".to_string());

    notification_service::notify_scan_failed(scan.project_id, "CodeQL", &repository_name, scan.id, error).await;
}

async fn run(scan: &CodeqlScan) -> laravel::Result<(String, Vec<RawFinding>)> {
    let repository = ConnectedRepository::find(scan.connected_repository_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The connected repository no longer exists."))?;

    if repository.provider != "github" {
        return Err(laravel::Error::msg(
            "Only GitHub repositories support CodeQL scanning so far.",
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

    let dir = scanner_tools::clone_repository(&installation_id, &repository.full_name).await?;

    let result = scanner_tools::run_codeql(&dir).await;

    scanner_tools::cleanup(&dir).await;

    let (language, raw) = result?;

    Ok((language.to_string(), raw))
}

fn count_by_severity(findings: &[RawFinding]) -> (i32, i32, i32, i32) {
    let mut critical = 0;
    let mut high = 0;
    let mut medium = 0;
    let mut low = 0;

    for finding in findings {
        match finding.severity.as_str() {
            "critical" => critical += 1,
            "high" => high += 1,
            "medium" => medium += 1,
            _ => low += 1,
        }
    }

    (critical, high, medium, low)
}
