use laravel::db::AnyTransaction;

/// CodeQL as a fifth, independent scanner — its own table so its reconcile-and-close-missing
/// lifecycle never gets tangled with the native/Semgrep/Gitleaks "code_scan" run it's deliberately
/// kept separate from (see `jobs::run_codeql_scan`), the same reasoning that already keeps
/// supply-chain, container and secret scans each in their own table.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("codeql_scans", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("connected_repository_id").constrained().cascade_on_delete();

            table.string("status").default("queued");
            table.string("triggered_by").default("manual");
            table.string("language").nullable();
            table.integer("critical_count").unsigned().default(0);
            table.integer("high_count").unsigned().default(0);
            table.integer("medium_count").unsigned().default(0);
            table.integer("low_count").unsigned().default(0);
            table.text("findings").nullable();
            table.text("error").nullable();

            table.timestamps();

            table.index(["connected_repository_id", "created_at"]);
        })
        .await
}
