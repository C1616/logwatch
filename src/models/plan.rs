use laravel::model::model;
use laravel::numeric::Decimal;
use laravel::time::Timestamp;

#[model]
pub struct Plan {
    pub id: i64,
    pub key: String,
    pub name: String,
    pub price: Decimal,
    pub currency: String,
    pub interval: Option<String>,
    #[default]
    pub is_active: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
