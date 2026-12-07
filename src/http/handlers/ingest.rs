use laravel::http::HeaderMap;
use laravel::model::update;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::jobs::ProcessIngestedRecords;
use crate::models::Project;

fn token_from_headers(headers: &HeaderMap) -> Option<&str> {
    if let Some(token) = headers.get("X-Logwatch-Token").and_then(|value| value.to_str().ok()) {
        return Some(token);
    }

    let auth = headers.get(laravel::http::header::AUTHORIZATION)?.to_str().ok()?;
    let (scheme, token) = auth.split_once(' ')?;
    let token = token.trim();

    (scheme.eq_ignore_ascii_case("bearer") && !token.is_empty()).then_some(token)
}

async fn authenticated_project(headers: &HeaderMap) -> laravel::Result<Project> {
    let Some(token) = token_from_headers(headers) else {
        return Err(laravel::abort_with(401, "API Token is missing."));
    };

    Project::query()
        .filter(Project::api_token.eq(token))
        .first()
        .await?
        .ok_or_else(|| laravel::abort_with(401, "Invalid API Token."))
}

pub async fn store(headers: HeaderMap, Json(body): Json<Value>) -> laravel::Result<Json<Value>> {
    let mut project = authenticated_project(&headers).await?;

    let data = match &body {
        Value::Object(map) => map.get("records").cloned().unwrap_or_else(|| body.clone()),
        other => other.clone(),
    };

    let records = match data {
        Value::Array(records) => records,
        Value::Object(_) => vec![data],
        _ => return Err(laravel::abort_with(422, "Invalid payload structure.")),
    };

    if project.url.is_none()
        && let Some(app_url) = body.get("app_url").and_then(Value::as_str)
    {
        update!(project {
            url: Some(app_url.to_string())
        })
        .await?;
    }

    ProcessIngestedRecords { project, records }.dispatch().await?;

    Ok(Json(json!({ "message": "Data ingested successfully." })))
}
