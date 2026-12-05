use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table
                .foreign_id("current_team_id")
                .nullable()
                .references("teams")
                .null_on_delete();
        })
        .await
}
