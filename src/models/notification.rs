use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{Project, Team, User};

#[model]
pub struct Notification {
    pub id: i64,
    pub user_id: i64,
    pub team_id: i64,
    pub project_id: Option<i64>,
    pub kind: String,
    pub title: String,
    pub body: String,
    pub url: Option<String>,
    pub severity: Option<String>,
    pub related_type: Option<String>,
    pub related_id: Option<i64>,
    pub read_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub user: BelongsTo<User>,
    #[belongs_to]
    pub team: BelongsTo<Team>,
    #[belongs_to]
    pub project: BelongsTo<Option<Project>>,
}
