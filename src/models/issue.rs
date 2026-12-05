use laravel::model::{BelongsTo, HasMany, model};
use laravel::time::Timestamp;

use crate::models::{IssueActivity, Project, Record, User};

#[model]
pub struct Issue {
    pub id: i64,
    pub project_id: i64,
    pub hash: String,
    #[default]
    pub r#type: String,
    pub title: String,
    pub message: String,
    #[default]
    pub status: String,
    pub resolved_at: Option<Timestamp>,
    #[default]
    pub priority: String,
    pub assigned_to: Option<i64>,
    #[default]
    pub occurrences_count: i32,
    #[default]
    pub users_count: i32,
    pub first_seen_at: Option<Timestamp>,
    pub last_seen_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to(foreign_key = "assigned_to")]
    pub assignee: BelongsTo<Option<User>>,
    #[has_many]
    pub records: HasMany<Record>,
    #[has_many]
    pub activities: HasMany<IssueActivity>,
}
