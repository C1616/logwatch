use laravel::db::AnyTransaction;

/// A per-repository opt-in: automatically queue a Code Scan whenever new commits are pushed to
/// the repository's default branch, instead of only ever scanning on a manual click.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("connected_repositories", |table| {
            table.boolean("auto_scan_on_push").default(false);
        })
        .await
}
