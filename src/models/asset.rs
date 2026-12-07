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
    /// Ownership/risk/scanning/alerts/authorisation plus type-specific technical fields, as one
    /// JSON bag — see the migration that added this column for why.
    pub details: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
}

impl Asset {
    pub fn details_value(&self) -> serde_json::Value {
        self.details
            .as_deref()
            .and_then(|value| serde_json::from_str(value).ok())
            .unwrap_or_else(|| serde_json::json!({}))
    }
}
