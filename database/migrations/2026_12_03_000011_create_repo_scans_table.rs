use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("repo_scans", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("connected_repository_id").constrained().cascade_on_delete();

            table.string("status").default("queued");
            table.integer("files_scanned_count").unsigned().default(0);
            table.integer("critical_count").unsigned().default(0);
            table.integer("high_count").unsigned().default(0);
            table.integer("medium_count").unsigned().default(0);
            table.integer("low_count").unsigned().default(0);
            // JSON-encoded text, like `supply_chain_scans.vulnerabilities` — parsed on demand
            // rather than a typed column.
            table.text("findings").nullable();
            table.text("error").nullable();

            table.timestamps();

            table.index(["connected_repository_id", "created_at"]);
        })
        .await
}
