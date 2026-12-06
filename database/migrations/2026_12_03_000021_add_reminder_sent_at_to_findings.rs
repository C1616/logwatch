use laravel::db::AnyTransaction;

/// Tracks whether an accepted-risk finding's expiry reminder has already gone out, so the daily
/// `findings:expiring-exceptions` check doesn't re-email the same expiring finding every day.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("findings", |table| {
            table.timestamp("reminder_sent_at").nullable();
        })
        .await
}
