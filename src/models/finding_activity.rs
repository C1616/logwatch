use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Finding, User};

#[model]
pub struct FindingActivity {
    pub id: i64,
    pub finding_id: i64,
    pub user_id: Option<i64>,
    #[default]
    pub r#type: String,
    pub content: String,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub finding: BelongsTo<Finding>,
    #[belongs_to(foreign_key = "user_id")]
    pub user: BelongsTo<Option<User>>,
}
