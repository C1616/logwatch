use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{Asset, ConnectedRepository, Project, Team};
use crate::support::repository_scan_service;

const VALID_TYPES: [&str; 8] = [
    "server",
    "website",
    "api",
    "domain",
    "database",
    "network_device",
    "cloud_resource",
    "mobile_app",
];
const VALID_ENVIRONMENTS: [&str; 3] = ["production", "uat", "development"];
const VALID_CRITICALITIES: [&str; 4] = ["low", "medium", "high", "critical"];

fn str_field<'a>(value: &'a Value, key: &str) -> Option<&'a str> {
    value
        .get(key)
        .and_then(Value::as_str)
        .filter(|value| !value.trim().is_empty())
}

fn bool_field(value: &Value, key: &str) -> bool {
    value.get(key).and_then(Value::as_bool).unwrap_or(false)
}

/// The type-specific field that best identifies the asset (hostname/IP for a server, the URL for
/// a website, etc) — this becomes the top-level `identifier` column the table searches/displays.
fn extract_identifier(asset_type: &str, technical: &Value) -> Option<String> {
    let value = match asset_type {
        "server" => str_field(technical, "hostname").or_else(|| str_field(technical, "ip_addresses")),
        "website" => str_field(technical, "url"),
        "api" => str_field(technical, "base_url"),
        "domain" => str_field(technical, "root_domain"),
        "database" => str_field(technical, "host"),
        "network_device" => str_field(technical, "ip"),
        "cloud_resource" => str_field(technical, "resource_id"),
        "mobile_app" => str_field(technical, "package_id"),
        _ => None,
    };

    value.map(str::to_string)
}

/// Builds the `details` JSON bag from the raw request body, validating everything the Assets
/// form's three steps (Basics, Technical, Scanning & Alerts) require. Returns the validated
/// `(identifier, details_json)` pair, or a 422 naming the first problem found.
fn build_details(asset_type: &str, body: &Value) -> laravel::Result<(String, String)> {
    let Some(technical_owner) = str_field(body, "technical_owner") else {
        return Err(laravel::abort_with(422, "Technical owner is required."));
    };

    let environment = str_field(body, "environment").unwrap_or("");
    if !VALID_ENVIRONMENTS.contains(&environment) {
        return Err(laravel::abort_with(
            422,
            "Environment must be Production, UAT, or Development.",
        ));
    }

    let criticality = str_field(body, "criticality").unwrap_or("");
    if !VALID_CRITICALITIES.contains(&criticality) {
        return Err(laravel::abort_with(
            422,
            "Criticality must be Low, Medium, High, or Critical.",
        ));
    }

    let authorized = bool_field(body, "authorized");
    if !authorized {
        return Err(laravel::abort_with(
            422,
            "You must confirm you're authorised to scan this asset.",
        ));
    }

    let technical = body.get("technical").cloned().unwrap_or_else(|| json!({}));
    let identifier = extract_identifier(asset_type, &technical)
        .ok_or_else(|| laravel::abort_with(422, "The main address/hostname/URL for this asset type is required."))?;

    let tags: Vec<String> = body
        .get("tags")
        .and_then(Value::as_array)
        .map(|values| values.iter().filter_map(Value::as_str).map(str::to_string).collect())
        .unwrap_or_default();

    let alert_recipients: Vec<String> = body
        .get("alert_recipients")
        .and_then(Value::as_array)
        .map(|values| values.iter().filter_map(Value::as_str).map(str::to_string).collect())
        .unwrap_or_default();

    let alert_channels: Vec<String> = body
        .get("alert_channels")
        .and_then(Value::as_array)
        .map(|values| values.iter().filter_map(Value::as_str).map(str::to_string).collect())
        .unwrap_or_default();

    let details = json!({
        "description": str_field(body, "description"),
        "tags": tags,
        "ownership": {
            "business_owner": str_field(body, "business_owner"),
            "technical_owner": technical_owner,
            "department": str_field(body, "department"),
            "location": str_field(body, "location"),
        },
        "risk": {
            "environment": environment,
            "criticality": criticality,
            "data_classification": str_field(body, "data_classification"),
            "internet_facing": bool_field(body, "internet_facing"),
        },
        "scanning": {
            "enabled": authorized && bool_field(body, "scanning_enabled"),
            "profile": str_field(body, "scan_profile").unwrap_or("standard"),
            "frequency": str_field(body, "scan_frequency"),
            "window": str_field(body, "scan_window"),
            "excluded_targets": str_field(body, "excluded_targets"),
        },
        "alerts": {
            "recipients": alert_recipients,
            "channels": alert_channels,
            "min_severity": str_field(body, "alert_min_severity").unwrap_or("high"),
        },
        "authorization": {
            "authorized": authorized,
            "verification_method": str_field(body, "verification_method"),
        },
        "technical": technical,
    });

    Ok((identifier, details.to_string()))
}

/// The Assets inventory merges two sources: manually-added rows (this table) and Connected
/// Repositories (auto-discovered, already tracked by the Code Scans/Supply Chain/Secrets
/// scanners) — repositories aren't duplicated into this table, they're joined in here so there's
/// one place that owns repository scan status.
pub async fn index(_team: Team, project: Project) -> laravel::Result<Page> {
    let assets = Asset::query()
        .filter(Asset::project_id.eq(project.id))
        .latest(Asset::id)
        .get()
        .await?;

    let mut rows: Vec<Value> = assets
        .into_iter()
        .map(|asset| {
            let details = asset.details_value();
            let scanning_enabled = details
                .get("scanning")
                .and_then(|scanning| scanning.get("enabled"))
                .and_then(Value::as_bool)
                .unwrap_or(false);

            json!({
                "id": asset.id,
                "source": "manual",
                "name": asset.name,
                "type": asset.r#type,
                "identifier": asset.identifier,
                "status": if scanning_enabled { "not_tested" } else { "not_monitored" },
                "last_scanned_at": Value::Null,
                "open_findings_count": 0,
                "findings_url": Value::Null,
                "editable": true,
                "details": details,
            })
        })
        .collect();

    let repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .latest(ConnectedRepository::id)
        .get()
        .await?;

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
            "details": Value::Null,
        }));
    }

    Ok(inertia::render("projects/assets/index", props! { assets => rows }))
}

pub async fn store(project: Project, Json(body): Json<Value>) -> laravel::Result<Redirect> {
    let name = str_field(&body, "name")
        .ok_or_else(|| laravel::abort_with(422, "Name is required."))?
        .to_string();
    let asset_type = str_field(&body, "type").unwrap_or("");
    if !VALID_TYPES.contains(&asset_type) {
        return Err(laravel::abort_with(422, "Invalid asset type."));
    }

    let (identifier, details) = build_details(asset_type, &body)?;

    create!(Asset {
        project: &project,
        name,
        r#type: asset_type,
        identifier,
        details: Some(details)
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn update(project: Project, mut asset: Asset, Json(body): Json<Value>) -> laravel::Result<Redirect> {
    laravel::abort_unless(asset.project_id == project.id, 404)?;

    let name = str_field(&body, "name")
        .ok_or_else(|| laravel::abort_with(422, "Name is required."))?
        .to_string();
    let asset_type = str_field(&body, "type").unwrap_or("");
    if !VALID_TYPES.contains(&asset_type) {
        return Err(laravel::abort_with(422, "Invalid asset type."));
    }

    let (identifier, details) = build_details(asset_type, &body)?;

    update!(asset {
        name: name,
        r#type: asset_type,
        identifier: identifier,
        details: Some(details)
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn destroy(project: Project, asset: Asset) -> laravel::Result<Redirect> {
    laravel::abort_unless(asset.project_id == project.id, 404)?;

    Asset::query().filter(Asset::id.eq(asset.id)).delete().await?;

    Ok(Redirect::back())
}
