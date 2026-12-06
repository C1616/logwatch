use laravel::db::AnyTransaction;

/// Supports consolidating the four separate scan buttons into one "Scan now" action and a proper
/// automatic-scanning configuration: each scan now records what triggered it (manual/push/pr/
/// scheduled), and a repository can opt into daily/weekly scanning on top of the existing
/// push-triggered option.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("connected_repositories", |table| {
            table.boolean("auto_scan_daily").default(false);
            table.boolean("auto_scan_weekly").default(false);
        })
        .await?;

    for table_name in ["repo_scans", "supply_chain_scans", "container_scans", "secret_scans"] {
        tx.schema()
            .alter(table_name, |table| {
                table.string("triggered_by").default("manual");
            })
            .await?;
    }

    Ok(())
}
