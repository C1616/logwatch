use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("supply_chain_scans", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("connected_repository_id").constrained().cascade_on_delete();

            table.string("status").default("queued");
            table.integer("packages_count").unsigned().default(0);
            table.integer("vulnerable_packages_count").unsigned().default(0);
            table.integer("critical_count").unsigned().default(0);
            table.integer("high_count").unsigned().default(0);
            table.integer("medium_count").unsigned().default(0);
            table.integer("low_count").unsigned().default(0);
            table.integer("license_risk_count").unsigned().default(0);
            // JSON-encoded text, like `records.payload` — parsed on demand rather than a
            // typed column.
            table.text("vulnerabilities").nullable();
            table.text("manifests").nullable();
            table.text("packages").nullable();
            table.text("licenses").nullable();
            table.text("error").nullable();

            table.timestamps();

            table.index(["connected_repository_id", "created_at"]);
        })
        .await
}
