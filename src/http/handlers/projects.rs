use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::http::handlers::dashboard;
use crate::models::{Project, Team, Threshold};

pub async fn create_page() -> Page {
    inertia::render("projects/create/index", props! {})
}

/// Project settings: name/URL/retention (all real and editable here already via `update`), plus
/// Integrations, Alert Rules, Thresholds and the AI provider resolver — none of which are ported
/// yet, so this page shows them empty rather than 404ing the whole settings page over it.
pub async fn settings(team: Team, project: Project) -> laravel::Result<Page> {
    let members = team.members().joined().get().await?;
    let team_members: Vec<Value> = members
        .into_iter()
        .map(|member| json!({ "id": member.model.id, "name": member.model.name, "email": member.model.email }))
        .collect();

    let settings = project.settings_value();
    let testing_context = settings.get("testing_context").and_then(Value::as_str).unwrap_or("");
    let ai_settings = settings.get("ai").cloned().unwrap_or_else(|| json!({}));

    let thresholds: Vec<Value> = Threshold::query()
        .filter(Threshold::project_id.eq(project.id))
        .latest(Threshold::id)
        .get()
        .await?
        .into_iter()
        .map(|threshold| {
            json!({
                "id": threshold.id,
                "type": threshold.r#type,
                "key": threshold.key,
                "value": threshold.value,
                "is_enabled": threshold.is_enabled,
            })
        })
        .collect();

    Ok(inertia::render(
        "projects/settings/index",
        props! {
            project => json!({
                "id": project.id,
                "name": project.name,
                "slug": project.slug,
                "url": project.url,
                "api_token": project.api_token,
                "logo_url": Value::Null,
                "retention_days": project.retention_days,
                "uptime_check_interval": project.uptime_check_interval,
                "settings": settings,
                "thresholds": thresholds,
            }),
            integrations => Vec::<Value>::new(),
            alert_rules => Vec::<Value>::new(),
            available_types => ["slack", "discord", "telegram", "webhook", "email", "jira", "linear"],
            team_members,
            ai_settings => json!({
                "provider": ai_settings.get("provider").and_then(Value::as_str).unwrap_or("gemini"),
                "model": ai_settings.get("model").and_then(Value::as_str).unwrap_or(""),
                "endpoint": ai_settings.get("endpoint").and_then(Value::as_str).unwrap_or(""),
                "deployment": ai_settings.get("deployment").and_then(Value::as_str).unwrap_or(""),
                "configured": ai_settings.get("api_key").and_then(Value::as_str).is_some_and(|key| !key.is_empty()),
                "using_default": true,
                "testing_context": testing_context,
            }),
        },
    ))
}

#[laravel::input(fills = Project)]
#[validate(authenticated)]
pub struct NewProject {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(url, max_length(255))]
    url: Option<String>,
}

pub async fn store(team: Team, Valid(input): Valid<NewProject>) -> laravel::Result<Redirect> {
    create!(Project { team: &team, ..input }).await?;

    Ok(Redirect::intended(dashboard::show, ()))
}

#[laravel::input]
#[validate(authenticated)]
pub struct SaveProject {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(url, max_length(255))]
    url: Option<String>,
    #[validate(min_value(30))]
    uptime_check_interval: Option<i32>,
    #[validate(min_value(0), max_value(365))]
    retention_days: Option<i32>,
}

pub async fn update(team: Team, mut project: Project, Valid(form): Valid<SaveProject>) -> laravel::Result<Redirect> {
    laravel::abort_unless(project.team_id == team.id, 404)?;

    update!(project {
        name: form.name,
        url: form.url,
        uptime_check_interval: form.uptime_check_interval.unwrap_or(60),
        retention_days: form.retention_days.unwrap_or(7),
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn destroy(team: Team, project: Project) -> laravel::Result<Redirect> {
    laravel::abort_unless(project.team_id == team.id, 404)?;

    Project::query().filter(Project::id.eq(project.id)).delete().await?;

    Ok(Redirect::to(format!("/{}/dashboard", team.slug)))
}
