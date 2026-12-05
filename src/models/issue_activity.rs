use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Issue, User};

#[model]
pub struct IssueActivity {
    pub id: i64,
    pub issue_id: i64,
    pub user_id: Option<i64>,
    #[default]
    pub r#type: String,
    pub content: String,
    pub metadata: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub issue: BelongsTo<Issue>,
    #[belongs_to(foreign_key = "user_id")]
    pub user: BelongsTo<Option<User>>,
}
