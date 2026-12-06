use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{ConnectedRepository, Project, User};

/// One deduplicated security finding, shared across every scanner (Code Scans, Supply Chain
/// Scans, container/secret scanning, PR Reviews) — the central record each module's findings
/// list is really a view over, so a finding has one lifecycle no matter which scan first saw it.
#[model]
pub struct Finding {
    pub id: i64,
    pub project_id: i64,
    pub connected_repository_id: i64,
    pub source: String,
    pub fingerprint: String,
    pub rule: String,
    #[default]
    pub category: String,
    pub severity: String,
    pub title: String,
    pub detail: String,
    pub evidence: Option<String>,
    pub remediation: String,
    pub file: Option<String>,
    pub line: Option<i32>,
    #[default]
    pub status: String,
    #[default]
    pub confidence: String,
    pub cvss_score: Option<f32>,
    pub cvss_vector: Option<String>,
    pub assigned_to: Option<i64>,
    pub resolution_reason: Option<String>,
    pub accepted_until: Option<Timestamp>,
    pub occurrences_count: i32,
    pub first_seen_at: Timestamp,
    pub last_seen_at: Timestamp,
    pub resolved_at: Option<Timestamp>,
    pub reminder_sent_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to(foreign_key = "connected_repository_id")]
    pub repository: BelongsTo<ConnectedRepository>,
    #[belongs_to(foreign_key = "assigned_to")]
    pub assignee: BelongsTo<Option<User>>,
}
