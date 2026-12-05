use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("pr_reviews", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("connected_repository_id").constrained().cascade_on_delete();

            table.integer("pr_number").unsigned();
            table.string("title");
            table.string("author").nullable();
            table.string("head_sha").length(64);
            table.string("html_url").nullable();

            table.string("status").default("queued");
            table.string("risk_level").nullable();
            table.text("summary").nullable();
            // JSON-encoded text, like `repo_scans.findings` — parsed on demand rather than a
            // typed column.
            table.text("findings").nullable();
            table.boolean("comment_posted").default(false);
            table.text("error").nullable();

            table.timestamps();

            table.unique(["connected_repository_id", "pr_number", "head_sha"]).name("pr_reviews_unique_head");
            table.index(["project_id", "created_at"]);
        })
        .await
}
