use laravel::db::AnyTransaction;

/// One JSON bag for everything beyond name/type/identifier — ownership, risk, scanning, alerts,
/// authorisation, and type-specific technical fields — same role as `Project.settings`: callers
/// only ever need a slice of it at a time, so a typed column per field would mostly sit empty
/// (type-specific fields alone differ per asset type).
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("assets", |table| {
            table.text("details").nullable();
        })
        .await
}
