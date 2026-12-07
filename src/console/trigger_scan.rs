use laravel::console::{Console, command};
use laravel::model::create;

use crate::jobs::RunSupplyChainScan;
use crate::models::{ConnectedRepository, Project, SupplyChainScan};

/// A diagnostic twin of `github:debug`: queues a real Supply Chain Scan for one connected
/// repository from the command line, for verifying a fix without needing a browser session.
#[command("scan:supply-chain")]
async fn trigger_scan(repository_id: i64, console: &mut Console) -> laravel::Result<u8> {
    let Some(repository) = ConnectedRepository::find(repository_id).await? else {
        console.error("No such connected repository.");
        return Ok(1);
    };

    let Some(project) = Project::find(repository.project_id).await? else {
        console.error("No such project.");
        return Ok(1);
    };

    let scan = create!(SupplyChainScan {
        project: &project,
        repository: &repository,
        status: "queued".to_string(),
        triggered_by: "manual".to_string()
    })
    .await?;

    console.info(format!(
        "Queued supply chain scan {} for {}",
        scan.id, repository.full_name
    ));

    RunSupplyChainScan { scan }.dispatch().await?;

    Ok(0)
}
