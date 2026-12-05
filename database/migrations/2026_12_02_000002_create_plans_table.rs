use laravel::db::{self, AnyTransaction};

pub async fn migrate(tx: &mut AnyTransaction<'_>) -> laravel::Result<()> {
    tx.schema()
        .create("plans", |table| {
            table.id();
            table.string("key").unique();
            table.string("name");
            table.decimal("price", 10, 2);
            table.string("currency").length(3).default("ZMW");
            table.string("interval").nullable();
            table.boolean("is_active").default(true);
            table.timestamps();
        })
        .await?;

    db::query!(
        tx,
        "INSERT INTO plans (`key`, name, price, currency, `interval`, is_active, created_at, updated_at) VALUES \
         ('platform', 'Platform', 499.00, 'ZMW', 'month', 1, NOW(), NOW()), \
         ('one_time', 'One-time Pentest', 199.00, 'ZMW', NULL, 1, NOW(), NOW())"
    )
    .insert()
    .await?;

    Ok(())
}
