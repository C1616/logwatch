use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::models::{Project, Team, User};
use crate::support::get_setting;

#[derive(Default, Serialize, Deserialize)]
struct GithubAppSettings {
    #[serde(default)]
    app_slug: String,
}

async fn github_app_slug() -> laravel::Result<String> {
    let settings: GithubAppSettings = get_setting("integrations.github").await?;

    Ok(settings.app_slug)
}

async fn current_team_first_project(user: &User) -> laravel::Result<Option<(Team, Project)>> {
    let Some(team_id) = user.current_team_id else {
        return Ok(None);
    };
    let Some(team) = Team::find(team_id).await? else {
        return Ok(None);
    };
    let project = team.projects().first().await?;

    Ok(project.map(|project| (team, project)))
}

pub async fn show(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let github_app_slug = github_app_slug().await?;
    let onboarding_plan = current_team_first_project(&user)
        .await?
        .and_then(|(_, project)| project.settings_value().get("onboarding_plan").cloned());

    Ok(inertia::render(
        "onboarding/index",
        props! {
            githubAppConfigured => !github_app_slug.is_empty(),
            onboardingPlan => onboarding_plan,
        },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct StorePlan {
    #[validate(required, one_of("platform", "one_time"))]
    plan: String,
}

pub async fn store_plan(
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<StorePlan>,
) -> laravel::Result<Redirect> {
    if let Some((_, mut project)) = current_team_first_project(&user).await? {
        let mut settings = project.settings_value();
        settings["onboarding_plan"] = json!(form.plan);

        update!(project {
            settings: Some(settings.to_string())
        })
        .await?;
    }

    Ok(Redirect::back())
}

pub async fn complete(Authenticated(mut user): Authenticated<User>) -> laravel::Result<Redirect> {
    update!(user {
        onboarded_at: laravel::now()
    })
    .await?;

    match current_team_first_project(&user).await? {
        Some((team, _)) => Ok(Redirect::to(format!("/{}/dashboard", team.slug))),
        None => Ok(Redirect::to("/dashboard")),
    }
}

#[derive(Serialize, Deserialize)]
struct GithubInstallState {
    project_id: Option<i64>,
    user_id: i64,
}

pub async fn connect_github(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    let slug = github_app_slug().await?;

    if slug.is_empty() {
        return Ok(Redirect::to("/onboarding"));
    }

    let project_id = current_team_first_project(&user).await?.map(|(_, project)| project.id);
    let state = laravel::crypt::encrypt(GithubInstallState {
        project_id,
        user_id: user.id,
    })?;

    Ok(Redirect::to(format!(
        "https://github.com/apps/{slug}/installations/new?state={state}"
    )))
}

#[laravel::query]
pub struct GithubCallbackQuery {
    installation_id: Option<String>,
    state: Option<String>,
}

pub async fn github_callback(Query(query): Query<GithubCallbackQuery>) -> laravel::Result<Redirect> {
    if let (Some(installation_id), Some(state)) = (query.installation_id, query.state)
        && let Ok(state) = laravel::crypt::decrypt::<GithubInstallState>(&state)
        && let Some(project_id) = state.project_id
        && let Some(mut project) = Project::find(project_id).await?
    {
        let mut settings = project.settings_value();
        if !settings.get("github").is_some_and(|value| value.is_object()) {
            settings["github"] = json!({});
        }
        settings["github"]["installation_id"] = json!(installation_id);

        update!(project {
            settings: Some(settings.to_string())
        })
        .await?;
    }

    Ok(Redirect::to("/onboarding"))
}
