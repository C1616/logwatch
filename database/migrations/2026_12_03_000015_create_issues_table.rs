use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("issues", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.string("hash").index();
            table.string("type").default("exception");
            table.string("title");
            table.text("message");
            table.string("status").default("open");
            table.timestamp("resolved_at").nullable();
            table.string("priority").default("none");
            table.foreign_id("assigned_to").nullable().references("users").null_on_delete();

            table.integer("occurrences_count").unsigned().default(0);
            table.integer("users_count").unsigned().default(0);

            table.timestamp("first_seen_at").nullable();
            table.timestamp("last_seen_at").nullable();
            table.timestamps();

            table.unique(["project_id", "hash"]);
        })
        .await?;

    tx.schema()
        .alter("records", |table| {
            table.foreign_id("issue_id").nullable().constrained().null_on_delete();
        })
        .await
}
