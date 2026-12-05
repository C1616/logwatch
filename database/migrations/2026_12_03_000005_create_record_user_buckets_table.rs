use laravel::db::AnyTransaction;

/// Hour-bucketed per-user activity, for the "active users" / "top users" widgets without
/// scanning raw `records`.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("record_user_buckets", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.string("type").length(32);
            table.timestamp("bucket");
            table.string("user_key").length(64);

            table.integer("count").unsigned().default(0);
            table.integer("error_count").unsigned().default(0);
            table.timestamp("last_seen_at").nullable();

            table.unique(["project_id", "type", "bucket", "user_key"]);
        })
        .await
}
