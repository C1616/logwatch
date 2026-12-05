use std::collections::HashMap;

use laravel::model::{create, update};
use laravel::time::Timestamp;
use serde_json::{Value, json};

use crate::models::{ConnectedRepository, Finding, FindingActivity, Team, User};

pub async fn team_members_json(team: &Team) -> laravel::Result<Vec<Value>> {
    let members = team.members().joined().get().await?;

    Ok(members.into_iter().map(|member| json!({ "id": member.model.id, "name": member.model.name, "email": member.model.email })).collect())
}

/// Every finding for a project's repositories from one scanner source, newest-activity first,
/// each tagged with its repository's name and (when assigned) its assignee — the shared data
/// behind Code Scans' and Supply Chain Scans' findings lists. Includes every status; the
/// frontend's status filter decides what to show by default.
pub async fn for_project(project_id: i64, source: &str) -> laravel::Result<Vec<Value>> {
    let repositories = ConnectedRepository::query().filter(ConnectedRepository::project_id.eq(project_id)).get().await?;
    let repositories_by_id: HashMap<i64, &ConnectedRepository> = repositories.iter().map(|repository| (repository.id, repository)).collect();

    let findings =
        Finding::query().filter(Finding::project_id.eq(project_id) & Finding::source.eq(source)).order_by(Finding::last_seen_at.desc()).get().await?;

    let assignee_ids: Vec<i64> = findings.iter().filter_map(|finding| finding.assigned_to).collect();
    let assignees = users_by_id(&assignee_ids).await?;

    Ok(findings
        .iter()
        .map(|finding| {
            let repository_name = repositories_by_id.get(&finding.connected_repository_id).map(|repository| repository.full_name.clone()).unwrap_or_default();

            json!({
                "id": finding.id,
                "repository": repository_name,
                "repository_id": finding.connected_repository_id,
                "severity": finding.severity,
                "status": finding.status,
                "title": finding.title,
                "detail": finding.detail,
                "evidence": finding.evidence,
                "remediation": finding.remediation,
                "rule": finding.rule,
                "category": finding.category,
                "file": finding.file,
                "line": finding.line,
                "assigned_to": finding.assigned_to,
                "assignee": finding.assigned_to.and_then(|id| assignees.get(&id)).cloned(),
                "resolution_reason": finding.resolution_reason,
                "accepted_until": finding.accepted_until,
                "occurrences_count": finding.occurrences_count,
                "first_seen_at": finding.first_seen_at,
                "last_seen_at": finding.last_seen_at,
                "resolved_at": finding.resolved_at,
            })
        })
        .collect())
}

/// Severity counts over only the findings still outstanding (open, confirmed or reopened) — what
/// overview tiles and severity breakdowns show as current exposure. Fixed/accepted/false-positive
/// findings don't count toward "what needs attention."
pub fn open_severity_counts(findings: &[Value]) -> Value {
    let mut critical = 0i64;
    let mut high = 0i64;
    let mut medium = 0i64;
    let mut low = 0i64;

    for finding in findings {
        let status = finding.get("status").and_then(Value::as_str).unwrap_or("open");
        if !matches!(status, "open" | "confirmed" | "reopened") {
            continue;
        }

        match finding.get("severity").and_then(Value::as_str).unwrap_or("low") {
            "critical" => critical += 1,
            "high" => high += 1,
            "medium" => medium += 1,
            _ => low += 1,
        }
    }

    json!({
        "total": critical + high + medium + low,
        "critical": critical,
        "high": high,
        "medium": medium,
        "low": low,
    })
}

async fn users_by_id(ids: &[i64]) -> laravel::Result<HashMap<i64, Value>> {
    if ids.is_empty() {
        return Ok(HashMap::new());
    }

    let users = User::query().filter(User::id.is_in(ids.to_vec())).get().await?;

    Ok(users.into_iter().map(|user| (user.id, json!({ "id": user.id, "name": user.name }))).collect())
}

pub struct FindingUpdate {
    pub status: Option<String>,
    pub assigned_to: Option<Option<i64>>,
    pub resolution_reason: Option<String>,
    pub accepted_until: Option<Option<Timestamp>>,
}

/// Applies a status/assignment/acceptance change and logs an activity entry for each one that
/// actually changed — mirroring `issue_service::update_issue`.
pub async fn update_finding(mut finding: Finding, update: FindingUpdate, actor_user_id: Option<i64>) -> laravel::Result<()> {
    let old_status = finding.status.clone();
    let old_assigned_to = finding.assigned_to;

    if let Some(status) = update.status.clone() {
        let resolved_at = match status.as_str() {
            "fixed" | "false_positive" => Some(laravel::now().timestamp()),
            "open" | "confirmed" | "reopened" => None,
            _ => finding.resolved_at,
        };

        update!(finding { status, resolved_at }).await?;
    }

    if let Some(reason) = update.resolution_reason.clone() {
        update!(finding { resolution_reason: Some(reason) }).await?;
    }

    if let Some(accepted_until) = update.accepted_until {
        update!(finding { accepted_until }).await?;
    }

    if let Some(assigned_to) = update.assigned_to {
        update!(finding { assigned_to }).await?;
    }

    if let Some(status) = &update.status
        && *status != old_status
    {
        log_activity(finding.id, actor_user_id, "status_change", format!("changed status from {old_status} to {status}")).await?;
    }

    if let Some(assigned_to) = update.assigned_to
        && assigned_to != old_assigned_to
    {
        let assignee_name = match assigned_to {
            Some(id) => User::find(id).await?.map(|user| user.name).unwrap_or_else(|| "Unknown User".to_string()),
            None => "Unassigned".to_string(),
        };

        log_activity(finding.id, actor_user_id, "assignment", format!("assigned this finding to {assignee_name}")).await?;
    }

    Ok(())
}

pub async fn add_comment(finding_id: i64, actor_user_id: Option<i64>, content: String) -> laravel::Result<()> {
    log_activity(finding_id, actor_user_id, "comment", content).await
}

async fn log_activity(finding_id: i64, user_id: Option<i64>, activity_type: &str, content: String) -> laravel::Result<()> {
    create!(FindingActivity { finding_id, user_id, r#type: activity_type.to_string(), content }).await?;

    Ok(())
}
