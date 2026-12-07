use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::Project;

#[model]
pub struct Threshold {
    pub id: i64,
    pub project_id: i64,
    pub r#type: String,
    pub key: String,
    pub value: i32,
    #[default]
    pub is_enabled: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
}
