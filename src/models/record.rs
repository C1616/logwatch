use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Issue, Project};

#[model]
pub struct Record {
    pub id: i64,
    pub project_id: i64,
    pub r#type: String,
    pub fingerprint: Option<String>,
    pub user_key: Option<String>,
    pub ip: Option<String>,
    pub trace_id: Option<String>,
    pub message: Option<String>,
    /// JSON-encoded text rather than a typed column: the payload shape varies by `type` and is
    /// defined by whatever client library sends it, not by this app.
    pub payload: String,
    pub issue_id: Option<i64>,
    pub created_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to(foreign_key = "issue_id")]
    pub issue: BelongsTo<Option<Issue>>,
}
