use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("team_invitations", |table| {
            table.id();
            table.foreign_id("team_id").constrained().cascade_on_delete();
            table.string("email");
            table.string("role");
            table.string("code").length(64).unique();
            table
                .foreign_id("invited_by")
                .nullable()
                .references("users")
                .null_on_delete();
            table.timestamp("expires_at").nullable();
            table.timestamp("accepted_at").nullable();
            table.timestamps();
        })
        .await
}
