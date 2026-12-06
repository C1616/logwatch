use laravel::db::AnyTransaction;

/// The shared notification service's storage: one central `notifications` table every module
/// (Code Scans, PR Reviews, Supply Chain, Connected Repositories, Findings) writes into, read by
/// the in-app notification bell/centre — plus each user's own channel/severity preferences, kept
/// on `users` rather than a separate table since there's exactly one preference set per user.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("notifications", |table| {
            table.id();
            table.foreign_id("user_id").constrained().cascade_on_delete();
            table.foreign_id("team_id").constrained().cascade_on_delete();
            table.foreign_id("project_id").nullable().constrained().cascade_on_delete();

            // "finding_critical", "finding_reopened", "finding_fixed", "finding_assigned",
            // "pr_review_failed", "scan_failed", "exception_expiring" — see `notification_service`.
            table.string("kind");
            table.string("title");
            table.text("body");
            table.string("url").nullable();
            table.string("severity").nullable();

            // What this notification is about (a finding, a PR review, a scan) — together with
            // `kind`, lets the service skip creating a duplicate for the same event.
            table.string("related_type").nullable();
            table.big_integer("related_id").nullable();

            table.timestamp("read_at").nullable();

            table.timestamps();

            table.index(["user_id", "read_at"]);
            table.index(["related_type", "related_id", "kind"]);
        })
        .await?;

    tx.schema()
        .alter("users", |table| {
            table.text("notification_preferences").nullable();
        })
        .await
}
