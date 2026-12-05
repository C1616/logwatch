use laravel::db::AnyTransaction;

/// Hour-bucketed per-IP activity counts, for traffic-by-IP widgets without scanning raw
/// `records`.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("record_ip_buckets", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.string("type").length(32);
            table.timestamp("bucket");
            table.string("ip").length(45);

            table.integer("count").unsigned().default(0);

            table.unique(["project_id", "type", "bucket", "ip"]);
        })
        .await
}
