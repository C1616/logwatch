use laravel::db;
use laravel::time::Timestamp;
use serde_json::Value;

/// Upper bounds of the latency histogram buckets, in microseconds (the unit `duration` arrives
/// in on every record type that reports one).
const LATENCY_BOUNDARIES: [i64; 12] = [
    1000, 5000, 10000, 25000, 50000, 100000, 250000, 500000, 1_000_000, 2_500_000, 5_000_000, 10_000_000,
];

/// Types whose users are tracked for distinct-user counts — a stricter, rollup-specific notion
/// of "user" than the raw `records.user_key` column (see `support::user_key_for`): it excludes
/// guest ids and only applies to these types.
const USER_TRACKED_TYPES: [&str; 4] = ["request", "exception", "query", "queued-job"];

/// Types whose distinct users-per-group get a `record_group_user_buckets` presence row.
const GROUP_USER_TYPES: [&str; 1] = ["exception"];

const GUEST_ID_PREFIX: &str = "guest_";

#[derive(Default, Clone, Copy)]
struct Deltas {
    count: i64,
    ok_count: i64,
    client_error_count: i64,
    server_error_count: i64,
    neutral_count: i64,
    hits: i64,
    misses: i64,
    writes: i64,
    deletes: i64,
    authed_count: i64,
    sum_duration: f64,
    count_duration: i64,
    max_duration: Option<f64>,
    min_duration: Option<f64>,
    lat_le_1000: i64,
    lat_le_5000: i64,
    lat_le_10000: i64,
    lat_le_25000: i64,
    lat_le_50000: i64,
    lat_le_100000: i64,
    lat_le_250000: i64,
    lat_le_500000: i64,
    lat_le_1000000: i64,
    lat_le_2500000: i64,
    lat_le_5000000: i64,
    lat_le_10000000: i64,
    lat_le_inf: i64,
}

fn str_field<'a>(payload: &'a Value, key: &str) -> Option<&'a str> {
    payload
        .get(key)
        .and_then(Value::as_str)
        .filter(|value| !value.is_empty())
}

fn numeric_field(payload: &Value, key: &str) -> Option<f64> {
    payload.get(key).and_then(Value::as_f64)
}

fn latency_column(deltas: &mut Deltas, microseconds: f64) {
    for boundary in LATENCY_BOUNDARIES {
        if microseconds <= boundary as f64 {
            match boundary {
                1000 => deltas.lat_le_1000 = 1,
                5000 => deltas.lat_le_5000 = 1,
                10000 => deltas.lat_le_10000 = 1,
                25000 => deltas.lat_le_25000 = 1,
                50000 => deltas.lat_le_50000 = 1,
                100000 => deltas.lat_le_100000 = 1,
                250000 => deltas.lat_le_250000 = 1,
                500000 => deltas.lat_le_500000 = 1,
                1_000_000 => deltas.lat_le_1000000 = 1,
                2_500_000 => deltas.lat_le_2500000 = 1,
                5_000_000 => deltas.lat_le_5000000 = 1,
                10_000_000 => deltas.lat_le_10000000 = 1,
                _ => unreachable!(),
            }
            return;
        }
    }

    deltas.lat_le_inf = 1;
}

/// A record's contribution to its bucket's counters, as `RollupWriter::deltasFor` computes it.
fn deltas_for(record_type: &str, payload: &Value) -> Deltas {
    let mut deltas = Deltas {
        count: 1,
        ..Default::default()
    };

    let status = match record_type {
        "request" => numeric_field(payload, "status_code"),
        "outgoing-request" => numeric_field(payload, "status_code").or_else(|| numeric_field(payload, "status")),
        _ => None,
    };

    if let Some(status) = status {
        if status >= 500.0 {
            deltas.server_error_count = 1;
        } else if status >= 400.0 {
            deltas.client_error_count = 1;
        } else if status >= 100.0 {
            deltas.ok_count = 1;
        }
    }

    if record_type == "exception" {
        deltas.server_error_count = 1;
    }

    if record_type == "job-attempt" || record_type == "queued-job" {
        match str_field(payload, "status") {
            Some("processed") => deltas.ok_count = 1,
            Some("failed") => deltas.server_error_count = 1,
            Some("released") => deltas.neutral_count = 1,
            _ => {}
        }
    }

    if record_type == "command"
        && let Some(exit_code) = numeric_field(payload, "exit_code")
    {
        deltas.ok_count = i64::from(exit_code == 0.0);
        deltas.server_error_count = i64::from(exit_code != 0.0);
    }

    if record_type == "scheduled-task" {
        if str_field(payload, "status") == Some("skipped") {
            deltas.neutral_count = 1;
        } else if let Some(exit_code) = numeric_field(payload, "exit_code") {
            deltas.ok_count = i64::from(exit_code == 0.0);
            deltas.server_error_count = i64::from(exit_code != 0.0);
        }
    }

    if record_type == "cache-event" {
        match str_field(payload, "type") {
            Some("hit") => {
                deltas.hits = 1;
                deltas.ok_count = 1;
            }
            Some("miss") => {
                deltas.misses = 1;
                deltas.server_error_count = 1;
            }
            Some("write") => deltas.writes = 1,
            Some("delete") => deltas.deletes = 1,
            _ => {}
        }
    }

    if record_type == "notification"
        && (str_field(payload, "status") == Some("failed")
            || payload.get("failed").and_then(Value::as_bool) == Some(true))
    {
        deltas.server_error_count = 1;
    }

    if record_type == "mail" && str_field(payload, "mailer") != Some("log") {
        deltas.ok_count = 1;
    }

    if record_type == "request" && tracked_user_key_for(record_type, payload).is_some() {
        deltas.authed_count = 1;
    }

    if let Some(duration) = numeric_field(payload, "duration") {
        deltas.sum_duration = duration;
        deltas.count_duration = 1;
        deltas.max_duration = Some(duration);
        deltas.min_duration = Some(duration);
        latency_column(&mut deltas, duration);
    }

    deltas
}

/// The two columns a list page shows for a group, by record type — `RollupWriter::groupLabelsFor`.
fn group_labels_for(record_type: &str, payload: &Value) -> (Option<String>, Option<String>) {
    let first = |keys: &[&str]| keys.iter().find_map(|key| str_field(payload, key)).map(str::to_string);

    let (label, sublabel) = match record_type {
        "request" => (
            Some(first(&["method"]).unwrap_or_else(|| "GET".to_string())),
            Some(first(&["route_path", "path"]).unwrap_or_else(|| "/".to_string())),
        ),
        "exception" => (first(&["class"]), first(&["message"])),
        "query" => (
            Some(first(&["connection"]).unwrap_or_else(|| "mysql".to_string())),
            first(&["sql"]),
        ),
        "job-attempt" | "queued-job" => (
            Some(first(&["name", "job", "job_class"]).unwrap_or_else(|| "Unknown Job".to_string())),
            None,
        ),
        "command" => (
            Some(first(&["command", "name"]).unwrap_or_else(|| "Unknown Command".to_string())),
            None,
        ),
        "scheduled-task" => (
            Some(first(&["command", "name"]).unwrap_or_else(|| "Unknown Task".to_string())),
            first(&["cron", "expression", "schedule"]),
        ),
        "outgoing-request" => (first(&["host"]), None),
        "cache-event" => (first(&["key"]), first(&["store"])),
        "notification" => (first(&["class"]), first(&["channel"])),
        "mail" => (first(&["class"]), first(&["mailer"])),
        _ => (None, None),
    };

    (label.map(|label| label.chars().take(255).collect()), sublabel)
}

/// `RollupWriter::userKeyFor` — a stricter, type-restricted notion of "user" than
/// `support::user_key_for`, excluding guest ids.
fn tracked_user_key_for(record_type: &str, payload: &Value) -> Option<String> {
    if !USER_TRACKED_TYPES.contains(&record_type) {
        return None;
    }

    let user = payload.get("user")?;
    let scalar = match user {
        Value::Object(_) => user.get("id")?,
        other => other,
    };

    let key = match scalar {
        Value::String(value) => value.clone(),
        Value::Number(value) => value.to_string(),
        _ => return None,
    };

    if key.is_empty() || key.starts_with(GUEST_ID_PREFIX) {
        return None;
    }

    Some(key.chars().take(64).collect())
}

/// Folds one ingested record into the rollup tables. Unlike the original app's batch-merging
/// `RollupWriter::record()`, this upserts per record rather than pre-merging a whole ingest
/// batch into one upsert per table — simpler, at the cost of more round trips on a large batch.
pub async fn record(
    project_id: i64,
    record_type: &str,
    payload: &Value,
    fingerprint: Option<&str>,
    created_at: Timestamp,
) -> laravel::Result<()> {
    let deltas = deltas_for(record_type, payload);

    write_rollup(project_id, record_type, created_at, deltas).await?;

    if let Some(fingerprint) = fingerprint {
        let (label, sublabel) = group_labels_for(record_type, payload);
        write_group_rollup(
            project_id,
            record_type,
            created_at,
            fingerprint,
            &label,
            &sublabel,
            deltas,
        )
        .await?;
    }

    if let Some(ip) = str_field(payload, "ip") {
        let ip: String = ip.chars().take(45).collect();
        write_ip_bucket(project_id, record_type, created_at, &ip).await?;
    }

    if let Some(user_key) = tracked_user_key_for(record_type, payload) {
        let error_count = deltas.client_error_count + deltas.server_error_count;
        write_user_bucket(project_id, record_type, created_at, &user_key, error_count).await?;

        if let Some(fingerprint) = fingerprint
            && GROUP_USER_TYPES.contains(&record_type)
        {
            write_group_user_bucket(project_id, record_type, created_at, fingerprint, &user_key).await?;
        }
    }

    Ok(())
}

async fn write_rollup(project_id: i64, record_type: &str, created_at: Timestamp, d: Deltas) -> laravel::Result<()> {
    db::query!(
        "INSERT INTO record_rollups (
            project_id, type, bucket, count, ok_count, client_error_count, server_error_count, neutral_count,
            hits, misses, writes, deletes, authed_count, sum_duration, count_duration, max_duration, min_duration,
            lat_le_1000, lat_le_5000, lat_le_10000, lat_le_25000, lat_le_50000, lat_le_100000, lat_le_250000,
            lat_le_500000, lat_le_1000000, lat_le_2500000, lat_le_5000000, lat_le_10000000, lat_le_inf
        ) VALUES (
            {project_id}, {record_type}, DATE_FORMAT({created_at}, '%Y-%m-%d %H:%i:00'), {d.count}, {d.ok_count},
            {d.client_error_count}, {d.server_error_count}, {d.neutral_count}, {d.hits}, {d.misses}, {d.writes},
            {d.deletes}, {d.authed_count}, {d.sum_duration}, {d.count_duration}, {d.max_duration}, {d.min_duration},
            {d.lat_le_1000}, {d.lat_le_5000}, {d.lat_le_10000}, {d.lat_le_25000}, {d.lat_le_50000}, {d.lat_le_100000},
            {d.lat_le_250000}, {d.lat_le_500000}, {d.lat_le_1000000}, {d.lat_le_2500000}, {d.lat_le_5000000},
            {d.lat_le_10000000}, {d.lat_le_inf}
        )
        ON DUPLICATE KEY UPDATE
            count = count + VALUES(count), ok_count = ok_count + VALUES(ok_count),
            client_error_count = client_error_count + VALUES(client_error_count),
            server_error_count = server_error_count + VALUES(server_error_count),
            neutral_count = neutral_count + VALUES(neutral_count), hits = hits + VALUES(hits),
            misses = misses + VALUES(misses), writes = writes + VALUES(writes), deletes = deletes + VALUES(deletes),
            authed_count = authed_count + VALUES(authed_count), sum_duration = sum_duration + VALUES(sum_duration),
            count_duration = count_duration + VALUES(count_duration),
            max_duration = GREATEST(COALESCE(max_duration, VALUES(max_duration)), COALESCE(VALUES(max_duration), max_duration)),
            min_duration = LEAST(COALESCE(min_duration, VALUES(min_duration)), COALESCE(VALUES(min_duration), min_duration)),
            lat_le_1000 = lat_le_1000 + VALUES(lat_le_1000), lat_le_5000 = lat_le_5000 + VALUES(lat_le_5000),
            lat_le_10000 = lat_le_10000 + VALUES(lat_le_10000), lat_le_25000 = lat_le_25000 + VALUES(lat_le_25000),
            lat_le_50000 = lat_le_50000 + VALUES(lat_le_50000), lat_le_100000 = lat_le_100000 + VALUES(lat_le_100000),
            lat_le_250000 = lat_le_250000 + VALUES(lat_le_250000), lat_le_500000 = lat_le_500000 + VALUES(lat_le_500000),
            lat_le_1000000 = lat_le_1000000 + VALUES(lat_le_1000000),
            lat_le_2500000 = lat_le_2500000 + VALUES(lat_le_2500000),
            lat_le_5000000 = lat_le_5000000 + VALUES(lat_le_5000000),
            lat_le_10000000 = lat_le_10000000 + VALUES(lat_le_10000000),
            lat_le_inf = lat_le_inf + VALUES(lat_le_inf)"
    )
    .insert()
    .await?;

    Ok(())
}

#[allow(clippy::too_many_arguments)]
async fn write_group_rollup(
    project_id: i64,
    record_type: &str,
    created_at: Timestamp,
    group_key: &str,
    label: &Option<String>,
    sublabel: &Option<String>,
    d: Deltas,
) -> laravel::Result<()> {
    db::query!(
        "INSERT INTO record_group_rollups (
            project_id, type, bucket, group_key, label, sublabel, last_seen_at, count, ok_count, client_error_count,
            server_error_count, neutral_count, hits, misses, writes, deletes, authed_count, sum_duration,
            count_duration, max_duration, min_duration, lat_le_1000, lat_le_5000, lat_le_10000, lat_le_25000,
            lat_le_50000, lat_le_100000, lat_le_250000, lat_le_500000, lat_le_1000000, lat_le_2500000,
            lat_le_5000000, lat_le_10000000, lat_le_inf
        ) VALUES (
            {project_id}, {record_type}, DATE_FORMAT({created_at}, '%Y-%m-%d %H:00:00'), {group_key}, {label},
            {sublabel}, {created_at}, {d.count}, {d.ok_count}, {d.client_error_count}, {d.server_error_count},
            {d.neutral_count}, {d.hits}, {d.misses}, {d.writes}, {d.deletes}, {d.authed_count}, {d.sum_duration},
            {d.count_duration}, {d.max_duration}, {d.min_duration}, {d.lat_le_1000}, {d.lat_le_5000},
            {d.lat_le_10000}, {d.lat_le_25000}, {d.lat_le_50000}, {d.lat_le_100000}, {d.lat_le_250000},
            {d.lat_le_500000}, {d.lat_le_1000000}, {d.lat_le_2500000}, {d.lat_le_5000000}, {d.lat_le_10000000},
            {d.lat_le_inf}
        )
        ON DUPLICATE KEY UPDATE
            label = VALUES(label), sublabel = VALUES(sublabel),
            last_seen_at = GREATEST(last_seen_at, VALUES(last_seen_at)),
            count = count + VALUES(count), ok_count = ok_count + VALUES(ok_count),
            client_error_count = client_error_count + VALUES(client_error_count),
            server_error_count = server_error_count + VALUES(server_error_count),
            neutral_count = neutral_count + VALUES(neutral_count), hits = hits + VALUES(hits),
            misses = misses + VALUES(misses), writes = writes + VALUES(writes), deletes = deletes + VALUES(deletes),
            authed_count = authed_count + VALUES(authed_count), sum_duration = sum_duration + VALUES(sum_duration),
            count_duration = count_duration + VALUES(count_duration),
            max_duration = GREATEST(COALESCE(max_duration, VALUES(max_duration)), COALESCE(VALUES(max_duration), max_duration)),
            min_duration = LEAST(COALESCE(min_duration, VALUES(min_duration)), COALESCE(VALUES(min_duration), min_duration)),
            lat_le_1000 = lat_le_1000 + VALUES(lat_le_1000), lat_le_5000 = lat_le_5000 + VALUES(lat_le_5000),
            lat_le_10000 = lat_le_10000 + VALUES(lat_le_10000), lat_le_25000 = lat_le_25000 + VALUES(lat_le_25000),
            lat_le_50000 = lat_le_50000 + VALUES(lat_le_50000), lat_le_100000 = lat_le_100000 + VALUES(lat_le_100000),
            lat_le_250000 = lat_le_250000 + VALUES(lat_le_250000), lat_le_500000 = lat_le_500000 + VALUES(lat_le_500000),
            lat_le_1000000 = lat_le_1000000 + VALUES(lat_le_1000000),
            lat_le_2500000 = lat_le_2500000 + VALUES(lat_le_2500000),
            lat_le_5000000 = lat_le_5000000 + VALUES(lat_le_5000000),
            lat_le_10000000 = lat_le_10000000 + VALUES(lat_le_10000000),
            lat_le_inf = lat_le_inf + VALUES(lat_le_inf)"
    )
    .insert()
    .await?;

    Ok(())
}

async fn write_ip_bucket(project_id: i64, record_type: &str, created_at: Timestamp, ip: &str) -> laravel::Result<()> {
    db::query!(
        "INSERT INTO record_ip_buckets (project_id, type, bucket, ip, count)
         VALUES ({project_id}, {record_type}, DATE_FORMAT({created_at}, '%Y-%m-%d %H:00:00'), {ip}, 1)
         ON DUPLICATE KEY UPDATE count = count + 1"
    )
    .insert()
    .await?;

    Ok(())
}

async fn write_user_bucket(
    project_id: i64,
    record_type: &str,
    created_at: Timestamp,
    user_key: &str,
    error_count: i64,
) -> laravel::Result<()> {
    db::query!(
        "INSERT INTO record_user_buckets (project_id, type, bucket, user_key, count, error_count, last_seen_at)
         VALUES ({project_id}, {record_type}, DATE_FORMAT({created_at}, '%Y-%m-%d %H:00:00'), {user_key}, 1, {error_count}, {created_at})
         ON DUPLICATE KEY UPDATE
             count = count + 1, error_count = error_count + VALUES(error_count),
             last_seen_at = GREATEST(last_seen_at, VALUES(last_seen_at))"
    )
    .insert()
    .await?;

    Ok(())
}

async fn write_group_user_bucket(
    project_id: i64,
    record_type: &str,
    created_at: Timestamp,
    group_key: &str,
    user_key: &str,
) -> laravel::Result<()> {
    db::query!(
        "INSERT IGNORE INTO record_group_user_buckets (project_id, type, bucket, group_key, user_key)
         VALUES ({project_id}, {record_type}, DATE_FORMAT({created_at}, '%Y-%m-%d %H:00:00'), {group_key}, {user_key})"
    )
    .insert()
    .await?;

    Ok(())
}
