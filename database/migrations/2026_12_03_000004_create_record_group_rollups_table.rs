use laravel::db::AnyTransaction;

/// Hour-bucketed counters per `(project, record type, group_key)` — the same counters as
/// `record_rollups`, split by the type's grouping key (e.g. a request's route, an exception's
/// hash) so per-group lists (and their own time series) don't need to scan raw `records`.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("record_group_rollups", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.string("type").length(32);
            table.timestamp("bucket");
            table.string("group_key").length(64);
            table.string("label").nullable();
            table.text("sublabel").nullable();
            table.timestamp("last_seen_at").nullable();

            table.integer("count").unsigned().default(0);
            table.integer("ok_count").unsigned().default(0);
            table.integer("client_error_count").unsigned().default(0);
            table.integer("server_error_count").unsigned().default(0);
            table.integer("neutral_count").unsigned().default(0);
            table.integer("hits").unsigned().default(0);
            table.integer("misses").unsigned().default(0);
            table.integer("writes").unsigned().default(0);
            table.integer("deletes").unsigned().default(0);
            table.integer("authed_count").unsigned().default(0);

            table.double("sum_duration").default(0);
            table.integer("count_duration").unsigned().default(0);
            table.double("max_duration").nullable();
            table.double("min_duration").nullable();

            for boundary in ["1000", "5000", "10000", "25000", "50000", "100000", "250000", "500000", "1000000", "2500000", "5000000", "10000000", "inf"] {
                table.big_integer(format!("lat_le_{boundary}")).unsigned().default(0);
            }

            table.unique(["project_id", "type", "bucket", "group_key"]);
        })
        .await
}
