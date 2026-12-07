use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde::{Deserialize, Serialize};
use serde_json::json;

use crate::models::Plan;
use crate::support::{encrypted_or_existing, get_setting, set_setting};

#[derive(Default, Serialize, Deserialize)]
struct GithubSettings {
    #[serde(default)]
    app_id: String,
    #[serde(default)]
    app_slug: String,
    private_key: Option<String>,
    webhook_secret: Option<String>,
}

#[derive(Default, Serialize, Deserialize)]
struct GitlabSettings {
    #[serde(default)]
    client_id: String,
    #[serde(default)]
    redirect_uri: String,
    #[serde(default)]
    base_url: String,
    client_secret: Option<String>,
    webhook_secret: Option<String>,
}

#[derive(Serialize, Deserialize)]
struct LipilaSettings {
    #[serde(default = "default_mode")]
    mode: String,
    api_key: Option<String>,
    webhook_secret: Option<String>,
}

impl Default for LipilaSettings {
    fn default() -> Self {
        Self {
            mode: default_mode(),
            api_key: None,
            webhook_secret: None,
        }
    }
}

fn default_mode() -> String {
    "test".to_string()
}

#[derive(Serialize, Deserialize)]
struct AiDefaultSettings {
    #[serde(default = "default_ai_provider")]
    provider: String,
    #[serde(default)]
    model: String,
    api_key: Option<String>,
}

impl Default for AiDefaultSettings {
    fn default() -> Self {
        Self {
            provider: default_ai_provider(),
            model: String::new(),
            api_key: None,
        }
    }
}

fn default_ai_provider() -> String {
    "gemini".to_string()
}

pub async fn show() -> laravel::Result<Page> {
    let github: GithubSettings = get_setting("integrations.github").await?;
    let gitlab: GitlabSettings = get_setting("integrations.gitlab").await?;
    let lipila: LipilaSettings = get_setting("payments.lipila").await?;
    let ai_default: AiDefaultSettings = get_setting("ai.default").await?;
    let plans = Plan::query().oldest(Plan::id).get().await?;

    Ok(inertia::render(
        "admin/index",
        props! {
            webhookUrls => json!({
                "github": "/api/webhooks/github",
                "lipila": "/api/webhooks/lipila",
                "gitlabRedirect": "/gitlab/callback",
                "gitlab": "/api/webhooks/gitlab",
            }),
            github => json!({
                "app_id": github.app_id,
                "app_slug": github.app_slug,
                "has_private_key": github.private_key.is_some_and(|value| !value.is_empty()),
                "has_webhook_secret": github.webhook_secret.is_some_and(|value| !value.is_empty()),
            }),
            gitlab => json!({
                "client_id": gitlab.client_id,
                "redirect_uri": gitlab.redirect_uri,
                "base_url": gitlab.base_url,
                "has_client_secret": gitlab.client_secret.is_some_and(|value| !value.is_empty()),
                "has_webhook_secret": gitlab.webhook_secret.is_some_and(|value| !value.is_empty()),
            }),
            lipila => json!({
                "mode": lipila.mode,
                "has_api_key": lipila.api_key.is_some_and(|value| !value.is_empty()),
                "has_webhook_secret": lipila.webhook_secret.is_some_and(|value| !value.is_empty()),
            }),
            aiDefault => json!({
                "provider": ai_default.provider,
                "model": ai_default.model,
                "has_api_key": ai_default.api_key.is_some_and(|value| !value.is_empty()),
            }),
            plans,
        },
    ))
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateGithub {
    app_id: Option<String>,
    app_slug: Option<String>,
    private_key: Option<String>,
    webhook_secret: Option<String>,
}

pub async fn update_github(Valid(form): Valid<UpdateGithub>) -> laravel::Result<Redirect> {
    let existing: GithubSettings = get_setting("integrations.github").await?;

    set_setting(
        "integrations.github",
        &GithubSettings {
            app_id: form.app_id.unwrap_or_default(),
            app_slug: form.app_slug.unwrap_or_default(),
            private_key: encrypted_or_existing(form.private_key.as_deref(), existing.private_key)?,
            webhook_secret: encrypted_or_existing(form.webhook_secret.as_deref(), existing.webhook_secret)?,
        },
    )
    .await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateGitlab {
    client_id: Option<String>,
    client_secret: Option<String>,
    redirect_uri: Option<String>,
    #[validate(url, max_length(255))]
    base_url: Option<String>,
    webhook_secret: Option<String>,
}

pub async fn update_gitlab(Valid(form): Valid<UpdateGitlab>) -> laravel::Result<Redirect> {
    let existing: GitlabSettings = get_setting("integrations.gitlab").await?;

    set_setting(
        "integrations.gitlab",
        &GitlabSettings {
            client_id: form.client_id.unwrap_or_default(),
            redirect_uri: form.redirect_uri.unwrap_or_default(),
            base_url: form.base_url.unwrap_or_default(),
            client_secret: encrypted_or_existing(form.client_secret.as_deref(), existing.client_secret)?,
            webhook_secret: encrypted_or_existing(form.webhook_secret.as_deref(), existing.webhook_secret)?,
        },
    )
    .await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateLipila {
    #[validate(required, one_of("test", "live"))]
    mode: String,
    api_key: Option<String>,
    webhook_secret: Option<String>,
}

pub async fn update_lipila(Valid(form): Valid<UpdateLipila>) -> laravel::Result<Redirect> {
    let existing: LipilaSettings = get_setting("payments.lipila").await?;

    set_setting(
        "payments.lipila",
        &LipilaSettings {
            mode: form.mode,
            api_key: encrypted_or_existing(form.api_key.as_deref(), existing.api_key)?,
            webhook_secret: encrypted_or_existing(form.webhook_secret.as_deref(), existing.webhook_secret)?,
        },
    )
    .await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateAiDefault {
    #[validate(one_of("gemini", "anthropic", "openai"))]
    provider: Option<String>,
    model: Option<String>,
    api_key: Option<String>,
}

pub async fn update_ai_default(Valid(form): Valid<UpdateAiDefault>) -> laravel::Result<Redirect> {
    let existing: AiDefaultSettings = get_setting("ai.default").await?;

    set_setting(
        "ai.default",
        &AiDefaultSettings {
            provider: form.provider.unwrap_or(existing.provider),
            model: form.model.unwrap_or_default(),
            api_key: encrypted_or_existing(form.api_key.as_deref(), existing.api_key)?,
        },
    )
    .await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePlan {
    #[validate(required, max_length(255))]
    name: String,
    #[validate(required, min_value(0), max_value(99999999))]
    price: f64,
    #[validate(required, min_length(3), max_length(3))]
    currency: String,
    #[validate(required)]
    is_active: bool,
}

pub async fn update_plan(mut plan: Plan, Valid(form): Valid<UpdatePlan>) -> laravel::Result<Redirect> {
    let price = form.price.to_string().parse().unwrap_or_else(|_| plan.price.clone());

    update!(plan {
        name: form.name,
        price,
        currency: form.currency.to_uppercase(),
        is_active: form.is_active,
    })
    .await?;

    Ok(Redirect::back())
}
