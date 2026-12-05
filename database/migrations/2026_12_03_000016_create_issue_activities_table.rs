use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("issue_activities", |table| {
            table.id();
            table.foreign_id("issue_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").nullable().references("users").null_on_delete();
            table.string("type").default("comment");
            table.text("content");
            // JSON-encoded text, like every other JSON-ish column in this app — parsed on demand
            // rather than a typed column.
            table.text("metadata").nullable();
            table.timestamps();
        })
        .await
}
