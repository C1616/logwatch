use laravel::model::model;
use laravel::time::Timestamp;

#[model]
pub struct InstanceSetting {
    pub id: i64,
    pub key: String,
    pub value: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
