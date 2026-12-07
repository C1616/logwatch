use std::collections::HashMap;

use laravel::db::{self, FromRow, col, values};
use laravel::model::{create, update};
use serde_json::{Value, json};

use crate::models::{Issue, IssueActivity, Project, Record, User};

#[derive(Default)]
pub struct Filters {
    pub status: String,
    pub search: Option<String>,
}

/// Groups an ingested exception record into its issue by fingerprint — creating one the first
/// time this fingerprint is seen, otherwise bumping its occurrence count — and links the record
/// to it. The full original app also fires alerts and spike detection here; neither integrations
/// nor alert rules are built yet, so this only does the grouping itself.
pub async fn record_exception(
    project_id: i64,
    record_id: i64,
    hash: &str,
    title: &str,
    message: &str,
) -> laravel::Result<()> {
    let existing = Issue::query()
        .filter(Issue::project_id.eq(project_id) & Issue::hash.eq(hash))
        .first()
        .await?;

    let now = laravel::now().timestamp();

    let issue = match existing {
        Some(mut issue) => {
            update!(issue {
                occurrences_count: issue.occurrences_count + 1,
                last_seen_at: Some(now),
            })
            .await?;

            issue
        }
        None => {
            create!(Issue {
                project_id,
                hash: hash.to_string(),
                title: title.to_string(),
                message: message.to_string(),
                status: "open".to_string(),
                occurrences_count: 1,
                first_seen_at: Some(now),
                last_seen_at: Some(now),
            })
            .await?
        }
    };

    Record::query()
        .filter(Record::id.eq(record_id))
        .update_values(values! { issue_id: issue.id })
        .await?;

    Ok(())
}

/// Groups a slow-performance detection into its issue by hash — creating one the first time this
/// threshold is breached, otherwise bumping its occurrence count — mirroring `record_exception`
/// but tagged `r#type: "performance"` (exceptions default to "exception") so the Issues page's
/// own exceptions/performance view toggle can tell them apart. Returns the issue id and whether
/// this call created it, so the caller only notifies on a breach it hasn't already alerted on.
pub async fn record_slow_performance(
    project_id: i64,
    hash: &str,
    title: &str,
    message: &str,
) -> laravel::Result<(i64, bool)> {
    let existing = Issue::query()
        .filter(Issue::project_id.eq(project_id) & Issue::hash.eq(hash))
        .first()
        .await?;

    let now = laravel::now().timestamp();

    match existing {
        Some(mut issue) => {
            update!(issue {
                occurrences_count: issue.occurrences_count + 1,
                last_seen_at: Some(now),
                message: message.to_string(),
            })
            .await?;

            Ok((issue.id, false))
        }
        None => {
            let issue = create!(Issue {
                project_id,
                hash: hash.to_string(),
                r#type: "performance".to_string(),
                title: title.to_string(),
                message: message.to_string(),
                status: "open".to_string(),
                occurrences_count: 1,
                first_seen_at: Some(now),
                last_seen_at: Some(now),
            })
            .await?;

            Ok((issue.id, true))
        }
    }
}

/// A page of issues, most recently seen first, with the records-count and assignee each row
/// needs — matching `IssueService::getPaginatedIssues`.
pub async fn paginated_issues(project: &Project, filters: &Filters, current_user_id: i64) -> laravel::Result<Value> {
    let mut query = Issue::query().filter(Issue::project_id.eq(project.id));

    match filters.status.as_str() {
        "all" => {}
        "unassigned" => query = query.filter(Issue::assigned_to.is_null()),
        "mine" => query = query.filter(Issue::assigned_to.eq(current_user_id)),
        status => query = query.filter(Issue::status.eq(status)),
    }

    if let Some(search) = filters.search.as_deref().filter(|s| !s.is_empty()) {
        let pattern = format!("%{search}%");
        query = query.filter(Issue::title.like(&pattern) | Issue::message.like(&pattern));
    }

    let page = query.order_by(Issue::last_seen_at.desc()).paginate(20).await?;

    let issue_ids: Vec<i64> = page.items().iter().map(|issue| issue.id).collect();
    let records_count = records_count_by_issue(&issue_ids).await?;

    let assignee_ids: Vec<i64> = page.items().iter().filter_map(|issue| issue.assigned_to).collect();
    let assignees = users_by_id(&assignee_ids).await?;

    let page = page.map(|issue| {
        let assignee = issue.assigned_to.and_then(|id| assignees.get(&id)).cloned();

        json!({
            "id": issue.id,
            "hash": issue.hash,
            "type": issue.r#type,
            "title": issue.title,
            "message": issue.message,
            "status": issue.status,
            "priority": issue.priority,
            "assigned_to": issue.assigned_to,
            "assignee": assignee,
            "occurrences_count": issue.occurrences_count,
            "records_count": records_count.get(&issue.id).copied().unwrap_or(0),
            "first_seen_at": issue.first_seen_at,
            "last_seen_at": issue.last_seen_at,
            "created_at": issue.created_at,
        })
    });

    Ok(serde_json::to_value(page).unwrap_or(Value::Null))
}

async fn records_count_by_issue(issue_ids: &[i64]) -> laravel::Result<HashMap<i64, i64>> {
    if issue_ids.is_empty() {
        return Ok(HashMap::new());
    }

    #[derive(FromRow)]
    struct Row {
        issue_id: Option<i64>,
        count: i64,
    }

    let rows: Vec<Row> = db::table("records")
        .filter(col("issue_id").is_in(issue_ids.to_vec()))
        .select([col("issue_id").alias("issue_id"), col("id").count().alias("count")])
        .group_by([col("issue_id")])
        .get::<Row>()
        .await?;

    Ok(rows
        .into_iter()
        .filter_map(|row| row.issue_id.map(|id| (id, row.count)))
        .collect())
}

async fn users_by_id(ids: &[i64]) -> laravel::Result<HashMap<i64, Value>> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }

    let users = User::query().filter(User::id.is_in(ids.to_vec())).get().await?;

    Ok(users
        .into_iter()
        .map(|user| {
            (
                user.id,
                json!({ "id": user.id, "name": user.name, "email": user.email }),
            )
        })
        .collect())
}

/// Open/resolved/ignored counts for the issues summary strip.
pub async fn issue_counts(project_id: i64) -> laravel::Result<Value> {
    let open = Issue::query()
        .filter(Issue::project_id.eq(project_id) & Issue::status.eq("open"))
        .count()
        .await?;
    let resolved = Issue::query()
        .filter(Issue::project_id.eq(project_id) & Issue::status.eq("resolved"))
        .count()
        .await?;
    let ignored = Issue::query()
        .filter(Issue::project_id.eq(project_id) & Issue::status.eq("ignored"))
        .count()
        .await?;

    Ok(json!({ "open": open, "resolved": resolved, "ignored": ignored }))
}

/// Resolution-rate and average-resolution-time stats for the issues dashboard.
pub async fn performance_stats(project_id: i64) -> laravel::Result<Value> {
    let total = Issue::query().filter(Issue::project_id.eq(project_id)).count().await?;
    let resolved = Issue::query()
        .filter(Issue::project_id.eq(project_id) & Issue::status.eq("resolved"))
        .count()
        .await?;
    let open = Issue::query()
        .filter(Issue::project_id.eq(project_id) & Issue::status.eq("open"))
        .count()
        .await?;

    let resolution_rate = if total > 0 {
        (resolved as f64 / total as f64 * 1000.0).round() / 10.0
    } else {
        0.0
    };

    #[derive(FromRow)]
    struct AvgRow {
        avg_seconds: Option<f64>,
    }

    let avg_row = db::table("issues")
        .filter(col("project_id").eq(project_id) & col("resolved_at").is_not_null())
        .select([db::raw!("AVG(TIMESTAMPDIFF(SECOND, created_at, resolved_at))").alias("avg_seconds")])
        .first::<AvgRow>()
        .await?;

    let avg_resolution_hours = avg_row
        .and_then(|row| row.avg_seconds)
        .map(|seconds| (seconds / 3600.0 * 10.0).round() / 10.0)
        .unwrap_or(0.0);

    #[derive(FromRow)]
    struct TrendRow {
        date: String,
        count: i64,
    }

    let trend: Vec<TrendRow> = db::table("issues")
        .filter(col("project_id").eq(project_id) & col("created_at").ge(db::raw!("DATE_SUB(NOW(), INTERVAL 30 DAY)")))
        .select([
            db::raw!("DATE(created_at)").alias("date"),
            col("id").count().alias("count"),
        ])
        .group_by([db::raw!("date")])
        .get::<TrendRow>()
        .await?;

    Ok(json!({
        "resolution_rate": resolution_rate,
        "avg_resolution_time": avg_resolution_hours,
        "total_resolved": resolved,
        "open_issues": open,
        "daily_trend": trend.into_iter().map(|row| json!({ "date": row.date, "count": row.count })).collect::<Vec<_>>(),
    }))
}

pub struct IssueUpdate {
    pub status: Option<String>,
    pub priority: Option<String>,
    pub assigned_to: Option<Option<i64>>,
}

/// Applies the given changes and logs an activity entry for each one that actually changed —
/// matching `IssueService::updateIssue`.
pub async fn update_issue(mut issue: Issue, update: IssueUpdate, actor_user_id: Option<i64>) -> laravel::Result<()> {
    let old_status = issue.status.clone();
    let old_priority = issue.priority.clone();
    let old_assigned_to = issue.assigned_to;

    if let Some(status) = update.status.clone() {
        laravel::model::update!(issue { status }).await?;
    }

    if let Some(priority) = update.priority.clone() {
        laravel::model::update!(issue { priority }).await?;
    }

    if let Some(assigned_to) = update.assigned_to {
        laravel::model::update!(issue { assigned_to }).await?;
    }

    if let Some(status) = &update.status
        && *status != old_status
    {
        log_activity(
            issue.id,
            actor_user_id,
            "status_change",
            format!("changed status from {old_status} to {status}"),
        )
        .await?;

        if status == "resolved" && issue.resolved_at.is_none() {
            laravel::model::update!(issue {
                resolved_at: Some(laravel::now().timestamp())
            })
            .await?;
        }
    }

    if let Some(assigned_to) = update.assigned_to
        && assigned_to != old_assigned_to
    {
        let assignee_name = match assigned_to {
            Some(id) => User::find(id)
                .await?
                .map(|user| user.name)
                .unwrap_or_else(|| "Unknown User".to_string()),
            None => "Unassigned".to_string(),
        };

        log_activity(
            issue.id,
            actor_user_id,
            "assignment",
            format!("assigned this issue to {assignee_name}"),
        )
        .await?;
    }

    if let Some(priority) = &update.priority
        && *priority != old_priority
    {
        log_activity(
            issue.id,
            actor_user_id,
            "priority_change",
            format!("changed priority from {old_priority} to {priority}"),
        )
        .await?;
    }

    Ok(())
}

pub async fn add_comment(issue_id: i64, actor_user_id: Option<i64>, content: String) -> laravel::Result<()> {
    log_activity(issue_id, actor_user_id, "comment", content).await
}

async fn log_activity(
    issue_id: i64,
    user_id: Option<i64>,
    activity_type: &str,
    content: String,
) -> laravel::Result<()> {
    laravel::model::create!(IssueActivity {
        issue_id,
        user_id,
        r#type: activity_type.to_string(),
        content,
    })
    .await?;

    Ok(())
}
