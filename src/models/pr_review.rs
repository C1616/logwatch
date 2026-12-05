use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{ConnectedRepository, Project};

#[model]
pub struct PrReview {
    pub id: i64,
    pub project_id: i64,
    pub connected_repository_id: i64,
    pub pr_number: i32,
    pub title: String,
    pub author: Option<String>,
    pub head_sha: String,
    pub html_url: Option<String>,
    #[default]
    pub status: String,
    pub risk_level: Option<String>,
    pub summary: Option<String>,
    pub findings: Option<String>,
    #[default]
    pub comment_posted: bool,
    pub check_run_id: Option<i64>,
    pub check_conclusion: Option<String>,
    pub comment_id: Option<i64>,
    pub error: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to(foreign_key = "connected_repository_id")]
    pub repository: BelongsTo<ConnectedRepository>,
}
