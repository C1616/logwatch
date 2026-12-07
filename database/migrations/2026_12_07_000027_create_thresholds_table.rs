use laravel::db::AnyTransaction;

/// Performance thresholds (route/job/command/scheduled-task/query) a project can set — exceeding
/// one creates (or bumps) an Issue the same way an exception does. See
/// `jobs::process_ingested_records` for where these get checked against incoming records.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("thresholds", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();

            table.string("type");
            table.string("key");
            table.integer("value").unsigned();
            table.boolean("is_enabled").default(true);

            table.timestamps();

            table.index(["project_id", "type", "key"]);
        })
        .await
}
