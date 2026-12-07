use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{Asset, ConnectedRepository, Project, Team};
use crate::support::repository_scan_service;

const VALID_TYPES: [&str; 3] = ["website", "application", "server"];

/// The Assets inventory merges two sources: manually-added rows (this table) and Connected
/// Repositories (auto-discovered, already tracked by the Code Scans/Supply Chain/Secrets
/// scanners) — repositories aren't duplicated into this table, they're joined in here so there's
/// one place that owns repository scan status.
pub async fn index(_team: Team, project: Project) -> laravel::Result<Page> {
    let assets = Asset::query().filter(Asset::project_id.eq(project.id)).latest(Asset::id).get().await?;

    let mut rows: Vec<Value> = assets
        .into_iter()
        .map(|asset| {
            json!({
                "id": asset.id,
                "source": "manual",
                "name": asset.name,
                "type": asset.r#type,
                "identifier": asset.identifier,
                "status": "not_monitored",
                "last_scanned_at": Value::Null,
                "open_findings_count": 0,
                "findings_url": Value::Null,
                "editable": true,
            })
        })
        .collect();

    let repositories = ConnectedRepository::query().filter(ConnectedRepository::project_id.eq(project.id)).latest(ConnectedRepository::id).get().await?;

    let open_counts = repository_scan_service::open_findings_counts(project.id).await?;

    for repo in repositories {
        let open_count = open_counts.get(&repo.id).copied().unwrap_or(0);
        let last_scanned_at = repository_scan_service::last_scanned_at(repo.id).await?;

        let status = if open_count > 0 {
            "needs_attention"
        } else if last_scanned_at.is_none() {
            "not_tested"
        } else {
            "clean"
        };

        rows.push(json!({
            "id": repo.id,
            "source": "repository",
            "name": repo.full_name,
            "type": "repository",
            "identifier": repo.html_url,
            "status": status,
            "last_scanned_at": last_scanned_at,
            "open_findings_count": open_count,
            "findings_url": format!("repositories?repository={}", repo.id),
            "editable": false,
        }));
    }

    Ok(inertia::render("projects/assets/index", props! { assets => rows }))
}

#[laravel::input]
#[validate(authenticated)]
pub struct StoreAsset {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(required, one_of("website", "application", "server"))]
    r#type: String,
    #[validate(required, max_length(255))]
    identifier: String,
}

pub async fn store(project: Project, Valid(form): Valid<StoreAsset>) -> laravel::Result<Redirect> {
    laravel::abort_unless(VALID_TYPES.contains(&form.r#type.as_str()), 422)?;

    create!(Asset { project: &project, name: form.name, r#type: form.r#type, identifier: form.identifier }).await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateAsset {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(required, one_of("website", "application", "server"))]
    r#type: String,
    #[validate(required, max_length(255))]
    identifier: String,
}

pub async fn update(project: Project, mut asset: Asset, Valid(form): Valid<UpdateAsset>) -> laravel::Result<Redirect> {
    laravel::abort_unless(asset.project_id == project.id, 404)?;
    laravel::abort_unless(VALID_TYPES.contains(&form.r#type.as_str()), 422)?;

    update!(asset { name: form.name, r#type: form.r#type, identifier: form.identifier }).await?;

    Ok(Redirect::back())
}

pub async fn destroy(project: Project, asset: Asset) -> laravel::Result<Redirect> {
    laravel::abort_unless(asset.project_id == project.id, 404)?;

    Asset::query().filter(Asset::id.eq(asset.id)).delete().await?;

    Ok(Redirect::back())
}
