use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use laravel::validation::Sometimes;
use serde_json::{Value, json};

use crate::models::{Issue, IssueActivity, Project, Record, Team, User};
use crate::support::issue_service::{self, Filters, IssueUpdate};

async fn team_members_json(team: &Team) -> laravel::Result<Vec<Value>> {
    let members = team.members().joined().get().await?;

    Ok(members
        .into_iter()
        .map(|member| json!({ "id": member.model.id, "name": member.model.name, "email": member.model.email }))
        .collect())
}

#[laravel::query]
pub struct IndexQuery {
    status: Option<String>,
    search: Option<String>,
}

pub async fn index(
    team: Team,
    project: Project,
    Authenticated(user): Authenticated<User>,
    Query(query): Query<IndexQuery>,
) -> laravel::Result<Page> {
    let filters = Filters {
        status: query.status.clone().unwrap_or_else(|| "open".to_string()),
        search: query.search.clone(),
    };

    let issues = issue_service::paginated_issues(&project, &filters, user.id).await?;
    let counts = issue_service::issue_counts(project.id).await?;
    let performance = issue_service::performance_stats(project.id).await?;
    let team_members = team_members_json(&team).await?;

    Ok(inertia::render(
        "projects/issues/index",
        props! {
            issues,
            filters => json!({ "status": filters.status, "search": filters.search }),
            counts,
            performance,
            team_members,
        },
    ))
}

pub async fn show(team: Team, project: Project, issue: Issue) -> laravel::Result<Page> {
    laravel::abort_unless(issue.project_id == project.id, 404)?;

    let latest_record = Record::query()
        .filter(Record::issue_id.eq(issue.id))
        .latest(Record::id)
        .limit(1)
        .get()
        .await?;

    let activities = IssueActivity::query()
        .filter(IssueActivity::issue_id.eq(issue.id))
        .order_by(IssueActivity::id.asc())
        .get()
        .await?;

    let user_ids: Vec<i64> = activities.iter().filter_map(|activity| activity.user_id).collect();
    let users: std::collections::HashMap<i64, Value> = if user_ids.is_empty() {
        std::collections::HashMap::new()
    } else {
        User::query()
            .filter(User::id.is_in(user_ids))
            .get()
            .await?
            .into_iter()
            .map(|user| (user.id, json!({ "id": user.id, "name": user.name })))
            .collect()
    };

    let records_json: Vec<Value> = latest_record
        .into_iter()
        .map(|record| {
            json!({
                "id": record.id,
                "type": record.r#type,
                "payload": serde_json::from_str::<Value>(&record.payload).unwrap_or(Value::Null),
                "created_at": record.created_at,
            })
        })
        .collect();

    let activities_json: Vec<Value> = activities
        .iter()
        .map(|activity| {
            json!({
                "id": activity.id,
                "type": activity.r#type,
                "content": activity.content,
                "user": activity.user_id.and_then(|id| users.get(&id)).cloned(),
                "created_at": activity.created_at,
            })
        })
        .collect();

    let team_members = team_members_json(&team).await?;

    Ok(inertia::render(
        "projects/issues/show",
        props! {
            issue => json!({
                "id": issue.id,
                "hash": issue.hash,
                "type": issue.r#type,
                "title": issue.title,
                "message": issue.message,
                "status": issue.status,
                "priority": issue.priority,
                "assigned_to": issue.assigned_to,
                "occurrences_count": issue.occurrences_count,
                "first_seen_at": issue.first_seen_at,
                "last_seen_at": issue.last_seen_at,
                "records": records_json,
                "activities": activities_json,
            }),
            team_members,
        },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateIssue {
    status: Option<String>,
    priority: Option<String>,
    /// `Missing` when the field was left out of the request, `Present(None)` when it was sent as
    /// `null` (clear the assignee) — a real, distinct action from leaving it alone.
    assigned_to: Sometimes<Option<i64>>,
}

pub async fn update(
    project: Project,
    issue: Issue,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<UpdateIssue>,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(issue.project_id == project.id, 404)?;

    issue_service::update_issue(
        issue,
        IssueUpdate {
            status: form.status,
            priority: form.priority,
            assigned_to: form.assigned_to.present().copied(),
        },
        Some(user.id),
    )
    .await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct CommentOnIssue {
    #[validate(required)]
    comment: String,
}

pub async fn comment(
    project: Project,
    issue: Issue,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CommentOnIssue>,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(issue.project_id == project.id, 404)?;

    issue_service::add_comment(issue.id, Some(user.id), form.comment).await?;

    Ok(Redirect::back())
}
