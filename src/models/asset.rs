use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::Project;

#[model]
pub struct Asset {
    pub id: i64,
    pub project_id: i64,
    pub name: String,
    pub r#type: String,
    pub identifier: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
}
