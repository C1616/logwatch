use laravel::db::AnyTransaction;

/// Lets a PR review update its previous comment instead of posting a new one on every push, and
/// lets a repository suppress a specific rule (with a reason) instead of being flagged on every
/// scan and review.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("pr_reviews", |table| {
            table.big_integer("comment_id").unsigned().nullable();
        })
        .await?;

    tx.schema()
        .create("repository_rule_exceptions", |table| {
            table.id();
            table.foreign_id("connected_repository_id").constrained().cascade_on_delete();
            table.string("rule");
            table.text("reason");
            table.foreign_id("created_by").nullable().references("users").null_on_delete();
            table.timestamps();

            table.unique(["connected_repository_id", "rule"]);
        })
        .await
}
