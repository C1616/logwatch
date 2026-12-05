use laravel::db::AnyTransaction;

/// Presence-only rows (no counters) recording that `user_key` touched `group_key` in an hour
/// bucket, so "distinct users affected by this group" is a `COUNT(DISTINCT user_key)` over a
/// tiny table instead of a scan of raw `records`.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("record_group_user_buckets", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.string("type").length(32);
            table.timestamp("bucket");
            table.string("group_key").length(64);
            table.string("user_key").length(64);

            table.unique(["project_id", "type", "bucket", "group_key", "user_key"]).name("record_group_user_buckets_unique");
        })
        .await
}
