use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Project, User};

#[model]
pub struct ConnectedRepository {
    pub id: i64,
    pub project_id: i64,
    pub added_by: Option<i64>,
    #[default]
    pub provider: String,
    pub external_id: String,
    pub full_name: String,
    pub html_url: Option<String>,
    #[default]
    pub pr_reviews_enabled: bool,
    #[default]
    pub auto_patch_enabled: bool,
    #[default]
    pub block_merge_on_findings: bool,
    #[default]
    pub auto_scan_on_push: bool,
    #[default]
    pub auto_scan_daily: bool,
    #[default]
    pub auto_scan_weekly: bool,
    #[default]
    pub production_facing: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to(foreign_key = "added_by")]
    pub added_by_user: BelongsTo<Option<User>>,
}
