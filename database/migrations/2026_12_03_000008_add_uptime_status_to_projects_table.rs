use laravel::db::AnyTransaction;

/// Columns the dashboard reads; the uptime-checker itself that writes them is a later module.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("projects", |table| {
            table.timestamp("last_uptime_check_at").nullable();
            table.string("last_uptime_status").nullable();
        })
        .await
}
