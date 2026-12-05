use laravel::console::{Console, command};
use laravel::db;

/// Delete ingested records past each project's retention window.
#[command("records:prune")]
async fn prune_records(console: &mut Console) -> laravel::Result<()> {
    let deleted = db::query!(
        "DELETE records FROM records \
         INNER JOIN projects ON projects.id = records.project_id \
         WHERE projects.retention_days > 0 \
         AND records.created_at < DATE_SUB(NOW(), INTERVAL projects.retention_days DAY)"
    )
    .delete()
    .await?;

    console.info(format!("Pruned {deleted} expired record(s)."));

    Ok(())
}
