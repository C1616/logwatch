use laravel::db::AnyTransaction;

/// Supports: finding confidence levels and real (never invented) CVSS data where a scanner
/// actually provides it; a per-repository "production-facing" flag that feeds Logwatch's own,
/// clearly-separate priority heuristic; and the SBOM-derived dependency graph (direct/transitive,
/// "depended on by") and license data Supply Chain Scans now extracts from the Syft SBOM it
/// already generates.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("findings", |table| {
            table.string("confidence").default("medium");
            table.float("cvss_score").nullable();
            table.string("cvss_vector").nullable();
        })
        .await?;

    tx.schema()
        .alter("connected_repositories", |table| {
            table.boolean("production_facing").default(false);
        })
        .await?;

    tx.schema()
        .alter("supply_chain_scans", |table| {
            table.long_text("dependency_graph").nullable();
        })
        .await
}
