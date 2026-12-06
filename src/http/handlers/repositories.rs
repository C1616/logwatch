use laravel::inertia::{self, Page, props};
use laravel::model::{create, update};
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{CodeqlScan, ConnectedRepository, ContainerScan, Project, RepoScan, RuleException, SecretScan, SupplyChainScan, Team, User};
use crate::support::repository_scan_service::Scanner;
use crate::support::{get_setting, github_app_client, repository_scan_service};

async fn rule_exceptions_summary(connected_repository_id: i64) -> laravel::Result<Vec<Value>> {
    let exceptions = RuleException::query()
        .filter(RuleException::connected_repository_id.eq(connected_repository_id))
        .latest(RuleException::id)
        .get()
        .await?;

    Ok(exceptions.into_iter().map(|exception| json!({ "id": exception.id, "rule": exception.rule, "reason": exception.reason })).collect())
}

/// Most vulnerabilities (or flagged licenses) sent to the browser per repository.
const MAX_VULNERABILITIES_SHOWN: usize = 50;

fn github_installation_id(project: &Project) -> Option<String> {
    project.settings_value().get("github")?.get("installation_id")?.as_str().map(str::to_string)
}

async fn supply_chain_summary(connected_repository_id: i64) -> laravel::Result<Option<Value>> {
    let scan = SupplyChainScan::query()
        .filter(SupplyChainScan::connected_repository_id.eq(connected_repository_id))
        .latest(SupplyChainScan::id)
        .first()
        .await?;

    let Some(scan) = scan else { return Ok(None) };

    let parse = |value: &Option<String>| value.as_deref().and_then(|text| serde_json::from_str::<Value>(text).ok());

    let mut vulnerabilities = parse(&scan.vulnerabilities).and_then(|v| v.as_array().cloned()).unwrap_or_default();
    vulnerabilities.truncate(MAX_VULNERABILITIES_SHOWN);

    let manifests = parse(&scan.manifests).unwrap_or_else(|| json!([]));
    let sbom_available = scan.sbom.as_ref().is_some_and(|sbom| !sbom.is_empty());
    let licenses = parse(&scan.licenses).and_then(|value| value.as_array().cloned()).unwrap_or_default();

    Ok(Some(json!({
        "status": scan.status,
        "packages_count": scan.packages_count,
        "vulnerable_packages_count": scan.vulnerable_packages_count,
        "critical": scan.critical_count,
        "high": scan.high_count,
        "medium": scan.medium_count,
        "low": scan.low_count,
        "manifests": manifests,
        "error": scan.error,
        "scanned_at": scan.created_at,
        "vulnerabilities": vulnerabilities,
        "sbom_available": sbom_available,
        "license_risk_count": scan.license_risk_count,
        "licenses": licenses,
    })))
}

async fn repo_scan_summary(connected_repository_id: i64) -> laravel::Result<Option<Value>> {
    let scan = RepoScan::query()
        .filter(RepoScan::connected_repository_id.eq(connected_repository_id))
        .latest(RepoScan::id)
        .first()
        .await?;

    let Some(scan) = scan else { return Ok(None) };

    let findings = scan
        .findings
        .as_deref()
        .and_then(|text| serde_json::from_str::<Value>(text).ok())
        .unwrap_or_else(|| json!([]));

    Ok(Some(json!({
        "status": scan.status,
        "files_scanned_count": scan.files_scanned_count,
        "critical": scan.critical_count,
        "high": scan.high_count,
        "medium": scan.medium_count,
        "low": scan.low_count,
        "error": scan.error,
        "scanned_at": scan.created_at,
        "findings": findings,
    })))
}

async fn container_scan_summary(connected_repository_id: i64) -> laravel::Result<Option<Value>> {
    let scan = ContainerScan::query()
        .filter(ContainerScan::connected_repository_id.eq(connected_repository_id))
        .latest(ContainerScan::id)
        .first()
        .await?;

    let Some(scan) = scan else { return Ok(None) };

    let findings = scan
        .findings
        .as_deref()
        .and_then(|text| serde_json::from_str::<Value>(text).ok())
        .unwrap_or_else(|| json!([]));

    Ok(Some(json!({
        "status": scan.status,
        "dockerfiles_scanned_count": scan.dockerfiles_scanned_count,
        "critical": scan.critical_count,
        "high": scan.high_count,
        "medium": scan.medium_count,
        "low": scan.low_count,
        "error": scan.error,
        "scanned_at": scan.created_at,
        "findings": findings,
    })))
}

async fn secret_scan_summary(connected_repository_id: i64) -> laravel::Result<Option<Value>> {
    let scan = SecretScan::query()
        .filter(SecretScan::connected_repository_id.eq(connected_repository_id))
        .latest(SecretScan::id)
        .first()
        .await?;

    let Some(scan) = scan else { return Ok(None) };

    let findings = scan
        .findings
        .as_deref()
        .and_then(|text| serde_json::from_str::<Value>(text).ok())
        .and_then(|value| value.as_array().cloned())
        .unwrap_or_default();

    Ok(Some(json!({
        "status": scan.status,
        "commits_scanned_count": scan.commits_scanned_count,
        "critical": scan.critical_count,
        "high": scan.high_count,
        "error": scan.error,
        "scanned_at": scan.created_at,
        "findings": findings,
    })))
}

async fn codeql_scan_summary(connected_repository_id: i64) -> laravel::Result<Option<Value>> {
    let scan = CodeqlScan::query()
        .filter(CodeqlScan::connected_repository_id.eq(connected_repository_id))
        .latest(CodeqlScan::id)
        .first()
        .await?;

    let Some(scan) = scan else { return Ok(None) };

    let findings_count = scan
        .findings
        .as_deref()
        .and_then(|text| serde_json::from_str::<Value>(text).ok())
        .and_then(|value| value.as_array().map(|array| array.len()))
        .unwrap_or(0);

    Ok(Some(json!({
        "status": scan.status,
        "language": scan.language,
        "critical": scan.critical_count,
        "high": scan.high_count,
        "medium": scan.medium_count,
        "low": scan.low_count,
        "error": scan.error,
        "scanned_at": scan.created_at,
        "findings_count": findings_count,
    })))
}

pub async fn index(_team: Team, project: Project) -> laravel::Result<Page> {
    let installation_id = github_installation_id(&project);
    let github_connected = installation_id.is_some();

    #[derive(Default, serde::Deserialize)]
    struct GithubSettings {
        webhook_secret: Option<String>,
    }
    let github_settings: GithubSettings = get_setting("integrations.github").await?;
    let github_webhook_configured = github_settings.webhook_secret.as_ref().is_some_and(|secret| !secret.is_empty());

    let connected_repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .latest(ConnectedRepository::id)
        .get()
        .await?;

    let findings_counts = repository_scan_service::open_findings_counts(project.id).await?;

    let mut repositories: Vec<Value> = Vec::with_capacity(connected_repositories.len());

    for repo in connected_repositories {
        let supply_chain = supply_chain_summary(repo.id).await?;
        let code_scan = repo_scan_summary(repo.id).await?;
        let container_scan = container_scan_summary(repo.id).await?;
        let secret_scan = secret_scan_summary(repo.id).await?;
        let codeql_scan = codeql_scan_summary(repo.id).await?;
        let rule_exceptions = rule_exceptions_summary(repo.id).await?;
        let last_scanned_at = repository_scan_service::last_scanned_at(repo.id).await?;

        repositories.push(json!({
            "id": repo.id,
            "provider": repo.provider,
            "full_name": repo.full_name,
            "html_url": repo.html_url,
            // Pentest scans (what the original app reads this from) aren't built yet.
            "status": "not_tested",
            "last_tested_at": Value::Null,
            "last_scanned_at": last_scanned_at,
            "open_findings_count": findings_counts.get(&repo.id).copied().unwrap_or(0),
            "pr_reviews_enabled": repo.pr_reviews_enabled,
            "auto_patch_enabled": repo.auto_patch_enabled,
            "block_merge_on_findings": repo.block_merge_on_findings,
            "auto_scan_on_push": repo.auto_scan_on_push,
            "auto_scan_daily": repo.auto_scan_daily,
            "auto_scan_weekly": repo.auto_scan_weekly,
            "production_facing": repo.production_facing,
            // Auto-patch PRs, and every scan type below except supply_chain, are later modules.
            "auto_patch_prs": 0,
            "auto_patch_latest_url": Value::Null,
            "auto_patch_latest_error": Value::Null,
            "supply_chain": supply_chain,
            "code_scan": code_scan,
            "container_scan": container_scan,
            "secret_scan": secret_scan,
            "codeql_scan": codeql_scan,
            "rule_exceptions": rule_exceptions,
        }));
    }

    Ok(inertia::render(
        "projects/repositories/index",
        props! {
            repositories,
            openIssuesCount => 0,
            githubConnected => github_connected,
            githubInstallationId => installation_id,
            gitlabConfigured => false,
            gitlabConnected => false,
            gitlabAccount => Value::Null,
            githubWebhookConfigured => github_webhook_configured,
        },
    ))
}

pub async fn scan_supply_chain(project: Project, repository: ConnectedRepository) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    if !repository_scan_service::queue(&project, &repository, Scanner::SupplyChain, "manual").await? {
        return Err(laravel::abort_with(422, "A dependency scan was started for this repository a moment ago. Please wait a minute."));
    }

    Ok(Redirect::back())
}

pub async fn scan_repo(project: Project, repository: ConnectedRepository) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    if !repository_scan_service::queue(&project, &repository, Scanner::Code, "manual").await? {
        return Err(laravel::abort_with(
            422,
            "A full-repository scan was started for this repository a moment ago. Please wait a couple of minutes.",
        ));
    }

    Ok(Redirect::back())
}

pub async fn scan_container(project: Project, repository: ConnectedRepository) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    if !repository_scan_service::queue(&project, &repository, Scanner::Container, "manual").await? {
        return Err(laravel::abort_with(422, "A container scan was started for this repository a moment ago. Please wait a couple of minutes."));
    }

    Ok(Redirect::back())
}

pub async fn scan_secrets(project: Project, repository: ConnectedRepository) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    if !repository_scan_service::queue(&project, &repository, Scanner::Secrets, "manual").await? {
        return Err(laravel::abort_with(422, "A secret history scan was started for this repository a moment ago. Please wait a couple of minutes."));
    }

    Ok(Redirect::back())
}

/// Replaces the four separate "Scan" buttons: the user picks which scanner(s) to run and they're
/// all queued through the same guarded path (skipping any already queued/running), in one action.
pub async fn scan_now(project: Project, repository: ConnectedRepository, Json(body): Json<Value>) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    let requested: Vec<Scanner> = body
        .get("scanners")
        .and_then(Value::as_array)
        .map(|values| values.iter().filter_map(Value::as_str).filter_map(Scanner::parse).collect())
        .unwrap_or_else(|| Scanner::ALL.to_vec());

    laravel::abort_if(requested.is_empty(), 422)?;

    for scanner in requested {
        repository_scan_service::queue(&project, &repository, scanner, "manual").await?;
    }

    Ok(Redirect::back())
}

#[laravel::query]
pub struct AvailableQuery {
    provider: Option<String>,
}

pub async fn available(project: Project, Query(query): Query<AvailableQuery>) -> laravel::Result<Json<Value>> {
    let provider = if query.provider.as_deref() == Some("gitlab") { "gitlab" } else { "github" };

    if provider == "gitlab" {
        return Err(laravel::abort_with(422, "GitLab is not connected for this project yet."));
    }

    let Some(installation_id) = github_installation_id(&project) else {
        return Err(laravel::abort_with(422, "GitHub is not connected for this project yet."));
    };

    let repositories = github_app_client::installation_repositories(&installation_id)
        .await
        .map_err(|error| laravel::abort_with(502, error.to_string()))?;

    let connected: Vec<String> = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id) & ConnectedRepository::provider.eq(provider))
        .pluck(ConnectedRepository::external_id)
        .await?;

    let available: Vec<Value> = repositories
        .into_iter()
        .filter(|repo| !connected.contains(&repo.id.to_string()))
        .map(|repo| json!({ "id": repo.id, "full_name": repo.full_name, "html_url": repo.html_url }))
        .collect();

    Ok(Json(json!({ "repositories": available })))
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    project: Project,
    Json(body): Json<Value>,
) -> laravel::Result<Redirect> {
    let provider = body.get("provider").and_then(Value::as_str).unwrap_or("github").to_string();

    let repos = body.get("repositories").and_then(Value::as_array).cloned().unwrap_or_default();
    laravel::abort_if(repos.is_empty(), 422)?;

    for repo in &repos {
        let Some(external_id) = repo.get("id").map(|value| match value {
            Value::String(value) => value.clone(),
            other => other.to_string(),
        }) else {
            continue;
        };

        let Some(full_name) = repo.get("full_name").and_then(Value::as_str) else { continue };
        let html_url = repo.get("html_url").and_then(Value::as_str);

        let exists = ConnectedRepository::query()
            .filter(
                ConnectedRepository::project_id.eq(project.id)
                    & ConnectedRepository::provider.eq(&provider)
                    & ConnectedRepository::external_id.eq(&external_id),
            )
            .exists()
            .await?;

        if !exists {
            create!(ConnectedRepository {
                project: &project,
                provider: provider.clone(),
                external_id,
                full_name,
                html_url,
                added_by: Some(user.id),
            })
            .await?;
        }
    }

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateRepository {
    pr_reviews_enabled: Option<bool>,
    auto_patch_enabled: Option<bool>,
    block_merge_on_findings: Option<bool>,
    auto_scan_on_push: Option<bool>,
    auto_scan_daily: Option<bool>,
    auto_scan_weekly: Option<bool>,
    production_facing: Option<bool>,
}

pub async fn update(
    project: Project,
    mut repository: ConnectedRepository,
    Valid(form): Valid<UpdateRepository>,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    if let Some(enabled) = form.pr_reviews_enabled {
        update!(repository { pr_reviews_enabled: enabled }).await?;
    }

    if let Some(enabled) = form.auto_patch_enabled {
        update!(repository { auto_patch_enabled: enabled }).await?;
    }

    if let Some(enabled) = form.block_merge_on_findings {
        update!(repository { block_merge_on_findings: enabled }).await?;
    }

    if let Some(enabled) = form.auto_scan_on_push {
        update!(repository { auto_scan_on_push: enabled }).await?;
    }

    if let Some(enabled) = form.auto_scan_daily {
        update!(repository { auto_scan_daily: enabled }).await?;
    }

    if let Some(enabled) = form.auto_scan_weekly {
        update!(repository { auto_scan_weekly: enabled }).await?;
    }

    if let Some(enabled) = form.production_facing {
        update!(repository { production_facing: enabled }).await?;
    }

    Ok(Redirect::back())
}

/// Downloads the CycloneDX SBOM Syft generated on the repository's latest completed dependency
/// scan — the "software component inventory" the Supply Chain Scans doc requirements ask for.
pub async fn sbom(project: Project, repository: ConnectedRepository) -> laravel::Result<laravel::http::Download> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    let scan = SupplyChainScan::query()
        .filter(SupplyChainScan::connected_repository_id.eq(repository.id) & SupplyChainScan::status.eq("completed"))
        .latest(SupplyChainScan::id)
        .first()
        .await?;

    let Some(sbom) = scan.and_then(|scan| scan.sbom).filter(|sbom| !sbom.is_empty()) else {
        return Err(laravel::abort_with(404, "No SBOM has been generated for this repository yet."));
    };

    let filename = format!("{}-sbom.cdx.json", repository.full_name.replace('/', "-"));

    Ok(laravel::http::Download::new(filename, sbom).content_type("application/json"))
}

pub async fn destroy(project: Project, repository: ConnectedRepository) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    ConnectedRepository::query().filter(ConnectedRepository::id.eq(repository.id)).delete().await?;

    Ok(Redirect::back())
}
