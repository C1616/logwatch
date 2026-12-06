use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{ConnectedRepository, User};

/// Suppresses a specific scanner rule, with a reason, on one repository — so a known false
/// positive (or an accepted risk) stops being reported on every code scan and PR review instead
/// of having to be worked around each time.
#[model(table = "repository_rule_exceptions")]
pub struct RuleException {
    pub id: i64,
    pub connected_repository_id: i64,
    pub rule: String,
    pub reason: String,
    pub created_by: Option<i64>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to(foreign_key = "connected_repository_id")]
    pub repository: BelongsTo<ConnectedRepository>,
    #[belongs_to(foreign_key = "created_by")]
    pub creator: BelongsTo<Option<User>>,
}
