use laravel::db::AnyTransaction;

/// The central findings table shared across Code Scans, PR Reviews, Supply Chain Scans and
/// container/secret scanning — one row per distinct vulnerability, deduplicated by a stable
/// fingerprint, carrying its own lifecycle independent of whichever scan run first (or most
/// recently) detected it. Each scan still writes its own historical JSON blob (unchanged) for
/// audit/scan-history purposes; this table is the overlay that tracks status, assignment and
/// resolution over time.
pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("findings", |table| {
            table.id();
            table.foreign_id("project_id").constrained().cascade_on_delete();
            table.foreign_id("connected_repository_id").constrained().cascade_on_delete();
            // "code_scan" | "supply_chain" | "container_scan" | "secret_scan" | "pr_review".
            table.string("source");
            table.string("fingerprint").length(64);
            table.string("rule");
            table.string("category").default("code");
            table.string("severity");
            table.string("title");
            table.text("detail");
            table.text("evidence").nullable();
            table.text("remediation");
            table.string("file").nullable();
            table.integer("line").unsigned().nullable();
            // "open" | "confirmed" | "fixed" | "accepted" | "false_positive" | "reopened".
            table.string("status").default("open");
            table.foreign_id("assigned_to").nullable().references("users").null_on_delete();
            table.text("resolution_reason").nullable();
            table.timestamp("accepted_until").nullable();
            table.integer("occurrences_count").unsigned().default(1);
            table.timestamp("first_seen_at");
            table.timestamp("last_seen_at");
            table.timestamp("resolved_at").nullable();
            table.timestamps();

            table.unique(["fingerprint"]);
            table.index(["project_id", "status"]);
            table.index(["connected_repository_id", "source"]);
        })
        .await?;

    tx.schema()
        .create("finding_activities", |table| {
            table.id();
            table.foreign_id("finding_id").constrained().cascade_on_delete();
            table.foreign_id("user_id").nullable().references("users").null_on_delete();
            table.string("type").default("comment");
            table.text("content");
            table.timestamps();
        })
        .await
}
