use std::collections::HashMap;

use laravel::inertia::{self, Page, props};
use serde_json::{Value, json};

use crate::models::{ConnectedRepository, PrReview, Project, Team};

/// Most findings sent to the browser per review.
const MAX_FINDINGS_SHOWN: usize = 50;

pub async fn index(_team: Team, project: Project) -> laravel::Result<Page> {
    let repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .get()
        .await?;

    let repositories_by_id: HashMap<i64, ConnectedRepository> = repositories
        .into_iter()
        .map(|repository| (repository.id, repository))
        .collect();

    let reviews = PrReview::query()
        .filter(PrReview::project_id.eq(project.id))
        .latest(PrReview::id)
        .paginate(20)
        .await?
        .map(|review| {
            let repository = repositories_by_id.get(&review.connected_repository_id);

            let findings = review
                .findings
                .as_deref()
                .and_then(|text| serde_json::from_str::<Value>(text).ok())
                .and_then(|value| value.as_array().cloned())
                .unwrap_or_default();
            let mut findings = findings;
            findings.truncate(MAX_FINDINGS_SHOWN);

            json!({
                "id": review.id,
                "repository_id": review.connected_repository_id,
                "repository": repository.map(|repo| &repo.full_name),
                "provider": repository.map(|repo| &repo.provider),
                "auto_patch_enabled": repository.is_some_and(|repo| repo.auto_patch_enabled),
                "block_merge_on_findings": repository.is_some_and(|repo| repo.block_merge_on_findings),
                "check_conclusion": review.check_conclusion,
                "pr_number": review.pr_number,
                "title": review.title,
                "author": review.author,
                "html_url": review.html_url,
                "status": review.status,
                "risk_level": review.risk_level,
                "summary": review.summary,
                "comment_posted": review.comment_posted,
                "error": review.error,
                "created_at": review.created_at,
                "findings": findings,
            })
        });

    let github_enabled = ConnectedRepository::query()
        .filter(
            ConnectedRepository::project_id.eq(project.id)
                & ConnectedRepository::provider.eq("github")
                & ConnectedRepository::pr_reviews_enabled.eq(true),
        )
        .count()
        .await?;

    #[derive(Default, serde::Deserialize)]
    struct GithubSettings {
        webhook_secret: Option<String>,
    }
    let github_settings: GithubSettings = crate::support::get_setting("integrations.github").await?;
    let github_webhook_configured = github_settings
        .webhook_secret
        .as_ref()
        .is_some_and(|secret| !secret.is_empty());

    let app_url = laravel::config().app.url.clone();

    Ok(inertia::render(
        "projects/pr-reviews/index",
        props! {
            reviews,
            enabledRepositories => json!({ "github": github_enabled, "gitlab": 0 }),
            webhookConfigured => json!({ "github": github_webhook_configured, "gitlab": false }),
            webhookUrls => json!({
                "github": format!("{app_url}/api/webhooks/github"),
                "gitlab": format!("{app_url}/api/webhooks/gitlab"),
            }),
        },
    ))
}
