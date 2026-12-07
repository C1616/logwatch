use laravel::db::AnyTransaction;

/// Manually-tracked assets (websites, applications, servers) a project wants an inventory of.
/// Connected Repositories are a separate, already-existing table — the Assets page merges both
/// in at the handler layer rather than duplicating repository rows in here.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("assets", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();

            table.string("name");
            table.string("type");
            table.string("identifier");

            table.timestamps();

            table.index(["project_id", "type"]);
        })
        .await
}
