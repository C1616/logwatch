use laravel::db::AnyTransaction;

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .alter("users", |table| {
            table.timestamp("onboarded_at").nullable();
            table.boolean("is_super_admin").default(false);
        })
        .await
}
