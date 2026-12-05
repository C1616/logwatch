use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("connected_repositories", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("added_by").nullable().references("users").null_on_delete();
            table.string("provider").default("github");
            table.string("external_id");
            table.string("full_name");
            table.string("html_url").nullable();
            table.boolean("pr_reviews_enabled").default(true);
            table.boolean("auto_patch_enabled").default(false);
            table.timestamps();

            table.unique(["project_id", "provider", "external_id"]);
        })
        .await
}
