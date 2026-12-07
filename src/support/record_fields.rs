use serde_json::Value;
use sha2::{Digest, Sha256};

fn str_field<'a>(payload: &'a Value, key: &str) -> Option<&'a str> {
    payload
        .get(key)
        .and_then(Value::as_str)
        .filter(|value| !value.is_empty())
}

fn digest(input: &str) -> String {
    let hash = Sha256::digest(input.as_bytes());
    format!("{hash:x}")[..32].to_string()
}

/// A stable grouping key for a record, used to group exceptions/requests/queries etc. into the
/// same issue or aggregate. `payload["_group"]` lets a client pick its own key directly.
pub fn fingerprint_for(record_type: &str, payload: &Value) -> Option<String> {
    if let Some(group) = str_field(payload, "_group") {
        return Some(group.to_string());
    }

    let id = match record_type {
        "request" => format!(
            "{}{}",
            str_field(payload, "method").unwrap_or("GET"),
            str_field(payload, "route_path")
                .or_else(|| str_field(payload, "path"))
                .unwrap_or("/"),
        ),
        "exception" => {
            format!(
                "{}{}",
                str_field(payload, "class").unwrap_or(""),
                str_field(payload, "message").unwrap_or("")
            )
        }
        "query" => str_field(payload, "sql").unwrap_or("").to_string(),
        "job" | "job-attempt" | "queued-job" => str_field(payload, "job")
            .or_else(|| str_field(payload, "name"))
            .or_else(|| str_field(payload, "job_class"))
            .unwrap_or("")
            .to_string(),
        "scheduled-task" => str_field(payload, "command").unwrap_or("").to_string(),
        "mail" => str_field(payload, "mailable").unwrap_or("").to_string(),
        "notification" => {
            format!(
                "{}{}",
                str_field(payload, "notification").unwrap_or(""),
                str_field(payload, "channel").unwrap_or("")
            )
        }
        _ => return None,
    };

    (!id.is_empty()).then(|| digest(&id))
}

/// The monitored end-user's identifier, from the payload the client sent — not the identity of
/// whoever is calling this ingest endpoint.
pub fn user_key_for(payload: &Value) -> Option<String> {
    let user = payload.get("user")?;
    let scalar = match user {
        Value::Object(_) => user.get("id")?,
        other => other,
    };

    let key = match scalar {
        Value::String(value) => value.clone(),
        Value::Number(value) => value.to_string(),
        Value::Bool(value) => value.to_string(),
        _ => return None,
    };

    (!key.is_empty()).then(|| key.chars().take(64).collect())
}

pub fn ip_for(payload: &Value) -> Option<String> {
    str_field(payload, "ip").map(|ip| ip.chars().take(45).collect())
}

pub fn trace_id_for(payload: &Value) -> Option<String> {
    str_field(payload, "trace_id").map(|id| id.chars().take(64).collect())
}

/// The searchable text for the `records.message` full-text column. For logs the level is folded
/// in, so searching "error" still finds error-level entries.
pub fn message_for(record_type: &str, payload: &Value) -> Option<String> {
    let message = str_field(payload, "message").unwrap_or("");

    let message = if record_type == "log" {
        format!("{} {}", str_field(payload, "level").unwrap_or(""), message)
            .trim()
            .to_string()
    } else {
        message.to_string()
    };

    (!message.is_empty()).then(|| message.chars().take(1000).collect())
}
