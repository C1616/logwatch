use std::time::{SystemTime, UNIX_EPOCH};

use jsonwebtoken::{Algorithm, EncodingKey, Header, encode};
use laravel::cache;
use laravel::http::client;
use laravel::time::ToSpan;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::support::get_setting;

/// Talks to GitHub as the installed GitHub App: signs its own JWT (RS256 — GitHub App auth is
/// just this one signature, no OAuth dance), exchanges it for a short-lived installation access
/// token, then lists the repositories that installation can see.
///
/// <https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-as-a-github-app>
#[derive(Default, Serialize, Deserialize)]
struct GithubAppConfig {
    #[serde(default)]
    app_id: String,
    #[serde(default)]
    app_slug: String,
    private_key: Option<String>,
    webhook_secret: Option<String>,
}

pub async fn is_configured() -> laravel::Result<bool> {
    let config: GithubAppConfig = get_setting("integrations.github").await?;

    Ok(!config.app_id.is_empty() && config.private_key.as_ref().is_some_and(|key| !key.is_empty()))
}

#[derive(serde::Serialize)]
pub struct InstallationRepository {
    pub id: i64,
    pub full_name: String,
    pub html_url: String,
}

#[derive(Deserialize)]
struct RepositoryListResponse {
    repositories: Vec<RawRepository>,
}

#[derive(Deserialize)]
struct RawRepository {
    id: i64,
    full_name: String,
    html_url: String,
}

/// Lists every repository the given installation has been granted access to, paginating
/// through all of them.
pub async fn installation_repositories(installation_id: &str) -> laravel::Result<Vec<InstallationRepository>> {
    let token = installation_access_token(installation_id).await?;
    let mut repositories = Vec::new();
    let mut page = 1u32;

    loop {
        let response = client::get("https://api.github.com/installation/repositories")
            .token(&token)
            .accept("application/vnd.github+json")
            .query([("per_page", "100"), ("page", &page.to_string())])
            .await?;

        if !response.successful() {
            return Err(laravel::Error::msg(format!(
                "GitHub installation repositories request failed: {}",
                response.text()
            )));
        }

        let page_body: RepositoryListResponse = response.json()?;
        let count = page_body.repositories.len();

        repositories.extend(page_body.repositories.into_iter().map(|repo| InstallationRepository {
            id: repo.id,
            full_name: repo.full_name,
            html_url: repo.html_url,
        }));

        if count < 100 {
            break;
        }

        page += 1;
    }

    Ok(repositories)
}

#[derive(Deserialize)]
struct TreeEntry {
    path: String,
    #[serde(rename = "type")]
    kind: String,
}

#[derive(Deserialize)]
struct TreeResponse {
    #[serde(default)]
    tree: Vec<TreeEntry>,
}

/// Every file path in the repository's default branch, found via a single recursive tree
/// listing. Returns an empty list (rather than failing) when the tree can't be read, matching
/// the original app: a scan should degrade to "found nothing" rather than error out.
async fn repository_tree(installation_id: &str, full_name: &str) -> laravel::Result<Vec<TreeEntry>> {
    let token = installation_access_token(installation_id).await?;

    let response = client::get(format!("https://api.github.com/repos/{full_name}/git/trees/HEAD"))
        .token(&token)
        .accept("application/vnd.github+json")
        .query([("recursive", "1")])
        .await?;

    if !response.successful() {
        return Ok(Vec::new());
    }

    Ok(response
        .json::<TreeResponse>()
        .map(|body| body.tree)
        .unwrap_or_default())
}

/// Every file (blob) path in the repository's default branch.
pub async fn repository_file_paths(installation_id: &str, full_name: &str) -> laravel::Result<Vec<String>> {
    let tree = repository_tree(installation_id, full_name).await?;

    Ok(tree
        .into_iter()
        .filter(|entry| entry.kind == "blob")
        .map(|entry| entry.path)
        .collect())
}

/// Every path in the repository's default branch whose filename matches one of `filenames`.
pub async fn find_files(installation_id: &str, full_name: &str, filenames: &[&str]) -> laravel::Result<Vec<String>> {
    let tree = repository_tree(installation_id, full_name).await?;

    Ok(tree
        .into_iter()
        .filter(|entry| entry.kind == "blob")
        .filter(|entry| {
            let name = entry.path.rsplit('/').next().unwrap_or(&entry.path);
            filenames.contains(&name)
        })
        .map(|entry| entry.path)
        .collect())
}

/// Reads a file from a repository as raw text, or `None` when it doesn't exist.
pub async fn file_contents(installation_id: &str, full_name: &str, path: &str) -> laravel::Result<Option<String>> {
    let token = installation_access_token(installation_id).await?;

    let response = client::get(format!("https://api.github.com/repos/{full_name}/contents/{path}"))
        .token(&token)
        .accept("application/vnd.github.raw+json")
        .await?;

    if response.status().as_u16() == 404 {
        return Ok(None);
    }

    if !response.successful() {
        return Err(laravel::Error::msg(format!("Could not read {path} from {full_name}.")));
    }

    Ok(Some(response.text().into_owned()))
}

#[derive(Deserialize)]
struct CommitAuthor {
    name: Option<String>,
    date: Option<String>,
}

#[derive(Deserialize)]
struct CommitDetail {
    message: String,
    author: Option<CommitAuthor>,
}

#[derive(Deserialize)]
struct RawCommit {
    sha: String,
    commit: CommitDetail,
}

pub struct RecentCommit {
    pub sha: String,
    pub message: String,
    pub author: Option<String>,
    pub date: Option<String>,
}

/// The repository's most recent commits, newest first. Capped at one page (100), same as the
/// original app — `limit` beyond that has no further effect.
pub async fn recent_commits(installation_id: &str, full_name: &str, limit: u32) -> laravel::Result<Vec<RecentCommit>> {
    let token = installation_access_token(installation_id).await?;

    let response = client::get(format!("https://api.github.com/repos/{full_name}/commits"))
        .token(&token)
        .accept("application/vnd.github+json")
        .query([("per_page", limit.min(100).to_string())])
        .await?;

    if !response.successful() {
        return Ok(Vec::new());
    }

    let commits: Vec<RawCommit> = response.json().unwrap_or_default();

    Ok(commits
        .into_iter()
        .map(|commit| RecentCommit {
            sha: commit.sha,
            message: commit.commit.message.lines().next().unwrap_or_default().to_string(),
            author: commit.commit.author.as_ref().and_then(|author| author.name.clone()),
            date: commit.commit.author.and_then(|author| author.date),
        })
        .collect())
}

/// The unified diff introduced by a single commit, against its parent.
pub async fn commit_diff(installation_id: &str, full_name: &str, sha: &str) -> laravel::Result<String> {
    let token = installation_access_token(installation_id).await?;

    let response = client::get(format!("https://api.github.com/repos/{full_name}/commits/{sha}"))
        .token(&token)
        .accept("application/vnd.github.diff")
        .await?;

    if !response.successful() {
        return Err(laravel::Error::msg(format!(
            "Could not read the diff of {full_name}@{sha}."
        )));
    }

    Ok(response.text().into_owned())
}

/// Reads a pull request's diff (the lines it adds and removes), for static analysis of just the
/// changed lines.
pub async fn pull_request_diff(installation_id: &str, full_name: &str, number: i64) -> laravel::Result<String> {
    let token = installation_access_token(installation_id).await?;

    let response = client::get(format!("https://api.github.com/repos/{full_name}/pulls/{number}"))
        .token(&token)
        .accept("application/vnd.github.diff")
        .await?;

    if !response.successful() {
        return Err(laravel::Error::msg(format!(
            "Could not read the diff of {full_name}#{number}."
        )));
    }

    Ok(response.text().into_owned())
}

#[derive(Deserialize)]
struct CommentResponse {
    id: i64,
}

/// Posts a comment on a pull request, returning its id (for a later push to the same PR to edit
/// in place) or `None` when GitHub refuses — for example, the app was only granted read access to
/// pull requests — rather than erroring, so a review still records its findings even when it
/// can't comment.
pub async fn comment_on_pull_request(
    installation_id: &str,
    full_name: &str,
    number: i64,
    body: &str,
) -> laravel::Result<Option<i64>> {
    let token = installation_access_token(installation_id).await?;

    let response = client::post(format!(
        "https://api.github.com/repos/{full_name}/issues/{number}/comments"
    ))
    .token(&token)
    .accept("application/vnd.github+json")
    .json(serde_json::json!({ "body": body }))
    .await?;

    if !response.successful() {
        return Ok(None);
    }

    Ok(response.json::<CommentResponse>().ok().map(|body| body.id))
}

/// Edits a comment Logwatch posted on an earlier push to the same pull request, so a PR pushed
/// several times accumulates one up-to-date review comment instead of a new one each time.
/// Returns `false` (rather than erroring) when the comment no longer exists or can't be edited —
/// the caller falls back to posting a fresh one.
pub async fn update_pull_request_comment(
    installation_id: &str,
    full_name: &str,
    comment_id: i64,
    body: &str,
) -> laravel::Result<bool> {
    let token = installation_access_token(installation_id).await?;

    let response = client::patch(format!(
        "https://api.github.com/repos/{full_name}/issues/comments/{comment_id}"
    ))
    .token(&token)
    .accept("application/vnd.github+json")
    .json(serde_json::json!({ "body": body }))
    .await?;

    Ok(response.successful())
}

/// One annotation attached to a GitHub Check Run's output — shows a finding inline, next to the
/// line of code that triggered it, in the PR's "Files changed" tab.
pub struct CheckAnnotation {
    pub path: String,
    pub line: u32,
    pub level: &'static str,
    pub title: String,
    pub message: String,
}

#[derive(Deserialize)]
struct CheckRunResponse {
    id: i64,
}

/// Starts a GitHub Check Run against a commit, in the `in_progress` state, so the PR shows a
/// pending security check immediately. Returns `None` (rather than erroring) when the app wasn't
/// granted the Checks permission, so a review still runs without blocking on it.
pub async fn create_check_run(
    installation_id: &str,
    full_name: &str,
    head_sha: &str,
    name: &str,
) -> laravel::Result<Option<i64>> {
    let token = installation_access_token(installation_id).await?;

    let response = client::post(format!("https://api.github.com/repos/{full_name}/check-runs"))
        .token(&token)
        .accept("application/vnd.github+json")
        .json(serde_json::json!({
            "name": name,
            "head_sha": head_sha,
            "status": "in_progress",
        }))
        .await?;

    if !response.successful() {
        return Ok(None);
    }

    Ok(response.json::<CheckRunResponse>().ok().map(|body| body.id))
}

/// Completes a previously started Check Run with its final pass/fail status, a human-readable
/// summary, and up to 50 inline annotations (GitHub's own cap per request).
pub async fn complete_check_run(
    installation_id: &str,
    full_name: &str,
    check_run_id: i64,
    conclusion: &str,
    title: &str,
    summary: &str,
    annotations: &[CheckAnnotation],
) -> laravel::Result<bool> {
    let token = installation_access_token(installation_id).await?;

    let annotations_json: Vec<Value> = annotations
        .iter()
        .take(50)
        .map(|annotation| {
            serde_json::json!({
                "path": annotation.path,
                "start_line": annotation.line,
                "end_line": annotation.line,
                "annotation_level": annotation.level,
                "title": annotation.title,
                "message": annotation.message,
            })
        })
        .collect();

    let response = client::patch(format!(
        "https://api.github.com/repos/{full_name}/check-runs/{check_run_id}"
    ))
    .token(&token)
    .accept("application/vnd.github+json")
    .json(serde_json::json!({
        "status": "completed",
        "conclusion": conclusion,
        "output": {
            "title": title,
            "summary": summary,
            "annotations": annotations_json,
        },
    }))
    .await?;

    Ok(response.successful())
}

/// An authenticated HTTPS clone URL for the repository, good for the same ~50-minute window as
/// the installation token it embeds — for tools (Semgrep, Gitleaks, OSV-Scanner) that need an
/// actual working tree on disk rather than file-by-file API reads.
pub async fn clone_url(installation_id: &str, full_name: &str) -> laravel::Result<String> {
    let token = installation_access_token(installation_id).await?;

    Ok(format!("https://x-access-token:{token}@github.com/{full_name}.git"))
}

/// Exchanges the App's signed JWT for a short-lived (1 hour) installation access token, scoped
/// to what that installation was granted. Cached for 50 minutes so repeated calls within that
/// window don't re-authenticate.
async fn installation_access_token(installation_id: &str) -> laravel::Result<String> {
    let installation_id = installation_id.to_string();

    cache::remember(
        &format!("github_installation_token:{installation_id}"),
        50.minutes(),
        move || {
            let installation_id = installation_id.clone();
            async move { request_installation_access_token(&installation_id).await }
        },
    )
    .await
}

#[derive(Deserialize)]
struct AccessTokenResponse {
    token: String,
}

async fn request_installation_access_token(installation_id: &str) -> laravel::Result<String> {
    let jwt = signed_app_jwt().await?;

    let response = client::post(format!(
        "https://api.github.com/app/installations/{installation_id}/access_tokens"
    ))
    .token(&jwt)
    .accept("application/vnd.github+json")
    .await?;

    if !response.successful() {
        return Err(laravel::Error::msg(format!(
            "GitHub installation token exchange failed: {}",
            response.text()
        )));
    }

    let body: AccessTokenResponse = response.json()?;

    Ok(body.token)
}

#[derive(Serialize)]
struct AppJwtClaims {
    iat: i64,
    exp: i64,
    iss: String,
}

/// Builds and RS256-signs the JWT GitHub requires to authenticate as the App itself (as opposed
/// to a specific installation).
async fn signed_app_jwt() -> laravel::Result<String> {
    let config: GithubAppConfig = get_setting("integrations.github").await?;

    if config.app_id.is_empty() {
        return Err(laravel::abort_with(422, "GitHub App is not configured yet."));
    }

    let Some(encrypted_key) = config.private_key.filter(|key| !key.is_empty()) else {
        return Err(laravel::abort_with(422, "GitHub App is not configured yet."));
    };

    let private_key_pem = laravel::crypt::decrypt_string(&encrypted_key)?;

    let now = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .expect("system clock is after 1970")
        .as_secs() as i64;

    let claims = AppJwtClaims {
        iat: now - 60,
        exp: now + 540,
        iss: config.app_id,
    };

    let key = EncodingKey::from_rsa_pem(private_key_pem.as_bytes())
        .map_err(|error| laravel::Error::msg(format!("Could not read the GitHub App private key: {error}")))?;

    encode(&Header::new(Algorithm::RS256), &claims, &key)
        .map_err(|error| laravel::Error::msg(format!("Could not sign the GitHub App JWT: {error}")))
}
