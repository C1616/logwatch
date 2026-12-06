use laravel::model::{BelongsTo, model};
use laravel::time::Timestamp;

use crate::models::{ConnectedRepository, Project};

#[model]
pub struct SupplyChainScan {
    pub id: i64,
    pub project_id: i64,
    pub connected_repository_id: i64,
    #[default]
    pub status: String,
    #[default]
    pub triggered_by: String,
    #[default]
    pub packages_count: i32,
    #[default]
    pub vulnerable_packages_count: i32,
    #[default]
    pub critical_count: i32,
    #[default]
    pub high_count: i32,
    #[default]
    pub medium_count: i32,
    #[default]
    pub low_count: i32,
    #[default]
    pub license_risk_count: i32,
    pub vulnerabilities: Option<String>,
    pub manifests: Option<String>,
    pub packages: Option<String>,
    pub licenses: Option<String>,
    pub sbom: Option<String>,
    pub dependency_graph: Option<String>,
    pub error: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub project: BelongsTo<Project>,
    #[belongs_to(foreign_key = "connected_repository_id")]
    pub repository: BelongsTo<ConnectedRepository>,
}
