use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("projects", |table| {
            table.string("url").nullable();
            table.string("api_token").length(32).unique().nullable();
            table.integer("uptime_check_interval").unsigned().default(60);
            table.integer("retention_days").unsigned().default(7);
        })
        .await
}
