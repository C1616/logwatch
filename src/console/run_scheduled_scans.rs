use laravel::console::{Console, command};

use crate::models::{ConnectedRepository, Project};
use crate::support::repository_scan_service::{self, Scanner};

/// Runs once a day: queues every scanner for a repository with daily auto-scan on, and for one
/// with weekly auto-scan on only when it hasn't been scanned (by anything) in the last 6 days —
/// there's no separate "which day of the week" setting, so "roughly once every 7 days" is what
/// weekly means here.
#[command("findings:run-scheduled-scans")]
async fn run_scheduled_scans(console: &mut Console) -> laravel::Result<u8> {
    let repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::auto_scan_daily.eq(true) | ConnectedRepository::auto_scan_weekly.eq(true))
        .get()
        .await?;

    let mut queued = 0;

    for repository in repositories {
        if repository.auto_scan_weekly
            && !repository.auto_scan_daily
            && repository_scan_service::scanned_within_days(repository.id, 6).await?
        {
            continue;
        }

        let Some(project) = Project::find(repository.project_id).await? else {
            continue;
        };

        for scanner in Scanner::ALL {
            if repository_scan_service::queue(&project, &repository, scanner, "scheduled").await? {
                queued += 1;
            }
        }
    }

    console.info(format!("Queued {queued} scheduled scan(s)."));

    Ok(0)
}
