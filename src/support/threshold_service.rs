use serde_json::Value;
use sha2::{Digest, Sha256};

use crate::models::{Project, Team, Threshold};
use crate::support::issue_service;
use crate::support::notification_service::{self, NotifyInput};

fn str_field<'a>(payload: &'a Value, key: &str) -> Option<&'a str> {
    payload
        .get(key)
        .and_then(Value::as_str)
        .filter(|value| !value.is_empty())
}

fn threshold_type_for(record_type: &str) -> Option<&'static str> {
    match record_type {
        "request" => Some("route"),
        "job-attempt" | "queued-job" => Some("job"),
        "command" => Some("command"),
        "scheduled-task" => Some("scheduled-task"),
        "query" => Some("query"),
        _ => None,
    }
}

fn key_for<'a>(threshold_type: &str, payload: &'a Value) -> Option<&'a str> {
    match threshold_type {
        "route" => Some(
            str_field(payload, "route_path")
                .or_else(|| str_field(payload, "path"))
                .unwrap_or("/"),
        ),
        "job" => Some(
            str_field(payload, "name")
                .or_else(|| str_field(payload, "job"))
                .unwrap_or("Unknown"),
        ),
        "command" | "scheduled-task" => Some(str_field(payload, "command").unwrap_or("Unknown")),
        "query" => Some(str_field(payload, "sql").unwrap_or("Unknown")),
        _ => None,
    }
}

fn title_case(text: &str) -> String {
    let mut chars = text.chars();
    match chars.next() {
        Some(first) => first.to_uppercase().collect::<String>() + chars.as_str(),
        None => String::new(),
    }
}

fn stable_hash(text: &str) -> String {
    let hash = Sha256::digest(text.as_bytes());
    format!("{hash:x}")[..32].to_string()
}

/// Checks one ingested record's duration against the project's performance thresholds —
/// mirroring the original app's `IngestService::checkThresholds`/`handleSlowPerformance`.
/// Durations arrive in microseconds; thresholds are authored in milliseconds (the Thresholds tab
/// shows "{value}ms"), hence the `* 1000` conversion below — skipping it fires a 500ms threshold
/// at 500µs, a thousand times too eagerly.
pub async fn check(project: &Project, record_type: &str, payload: &Value) -> laravel::Result<()> {
    let Some(duration) = payload.get("duration").and_then(Value::as_f64) else {
        return Ok(());
    };
    let Some(threshold_type) = threshold_type_for(record_type) else {
        return Ok(());
    };
    let Some(key) = key_for(threshold_type, payload) else {
        return Ok(());
    };

    let threshold = Threshold::query()
        .filter(
            Threshold::project_id.eq(project.id)
                & Threshold::r#type.eq(threshold_type)
                & Threshold::key.eq(key)
                & Threshold::is_enabled.eq(true),
        )
        .first()
        .await?;

    let Some(threshold) = threshold else { return Ok(()) };

    if duration <= f64::from(threshold.value) * 1000.0 {
        return Ok(());
    }

    let duration_ms = (duration / 1000.0 * 100.0).round() / 100.0;
    let title = format!("Slow {}: {key}", title_case(threshold_type));
    let message = format!("Duration: {duration_ms}ms (Threshold: {}ms)", threshold.value);
    let hash = stable_hash(&format!("slow_performance_{threshold_type}_{key}"));

    let (issue_id, was_created) = issue_service::record_slow_performance(project.id, &hash, &title, &message).await?;

    if was_created {
        notify_slow_performance(project, issue_id, &title, &message).await;
    }

    Ok(())
}

async fn notify_slow_performance(project: &Project, issue_id: i64, title: &str, message: &str) {
    let Ok(Some(team)) = Team::find(project.team_id).await else {
        return;
    };

    let url = format!(
        "{}/{}/{}/issues/{issue_id}",
        laravel::config().app.url,
        team.slug,
        project.slug
    );

    let _ = notification_service::notify_team(
        project,
        NotifyInput {
            kind: "slow_performance",
            severity: None,
            title: title.to_string(),
            body: message.to_string(),
            url: Some(url),
            related_type: Some("issue"),
            related_id: Some(issue_id),
        },
    )
    .await;
}
