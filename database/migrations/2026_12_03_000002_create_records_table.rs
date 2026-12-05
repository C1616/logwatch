use laravel::db::AnyTransaction;

/// The ingest write path's table. Indexes mirror the original app's final, load-tested set
/// (see its migration history for the query patterns each one covers) rather than the single
/// composite this starts with on day one, since a fresh table can just start there.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("records", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.string("type").length(32);
            table.string("fingerprint").nullable();
            table.string("user_key").length(64).nullable();
            table.string("ip").length(45).nullable();
            table.string("trace_id").length(64).nullable();
            table.string("message").length(1000).nullable();
            // Plain text, not a native JSON column: the model reads `payload` as a
            // `String` (parsed on demand, like `Project::settings`) rather than a
            // typed JSON value, and sqlx refuses to decode a JSON column into `String`.
            table.text("payload");
            table.timestamp("created_at");

            table.index(["project_id", "type", "created_at"]);
            table.index(["project_id", "created_at"]);
            table.index(["project_id", "type", "fingerprint"]);
            table.index(["project_id", "fingerprint", "created_at"]);
            table.index(["project_id", "user_key", "created_at"]);
            table.index(["project_id", "type", "created_at", "ip"]);
            table.index(["project_id", "trace_id"]);
            table.full_text("message");
        })
        .await
}
