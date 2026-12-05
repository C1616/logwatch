use laravel::db::AnyTransaction;

/// Adds the per-repository merge-blocking policy and the GitHub Check Run id each review's
/// in-progress/completed status updates are posted against.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("connected_repositories", |table| {
            table.boolean("block_merge_on_findings").default(false);
        })
        .await?;

    tx.schema()
        .alter("pr_reviews", |table| {
            table.big_integer("check_run_id").unsigned().nullable();
            table.string("check_conclusion").nullable();
        })
        .await
}
