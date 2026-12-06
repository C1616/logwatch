use laravel::db::AnyTransaction;

/// Stores the CycloneDX SBOM Syft generates for a dependency scan, so it can be downloaded and so
/// Grype can be run against it for a second, independent vulnerability source.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("supply_chain_scans", |table| {
            table.long_text("sbom").nullable();
        })
        .await
}
