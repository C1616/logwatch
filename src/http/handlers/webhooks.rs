use laravel::http::Request;
use laravel::model::create;
use laravel::prelude::*;
use serde::Deserialize;
use serde_json::{Value, json};
use sha2::{Digest, Sha256};

use crate::jobs::{RunPrReview, RunRepoScan};
use crate::models::{ConnectedRepository, PrReview, Project, RepoScan};
use crate::support::get_setting;

/// Pull request actions that put new code in front of a reviewer.
const REVIEWABLE_ACTIONS: [&str; 4] = ["opened", "reopened", "synchronize", "ready_for_review"];

#[derive(Default, Deserialize)]
struct GithubSettings {
    webhook_secret: Option<String>,
}

/// Receives events from the GitHub App.
///
/// Every delivery is authenticated with GitHub's HMAC signature (`X-Hub-Signature-256`) using the
/// webhook secret saved in Instance Admin; with no secret configured, nothing is accepted.
pub async fn github(request: Request) -> laravel::Result<Json<Value>> {
    let settings: GithubSettings = get_setting("integrations.github").await?;

    let Some(secret) = settings.webhook_secret.filter(|value| !value.is_empty()).and_then(|value| {
        laravel::crypt::decrypt_string(&value).ok().filter(|decrypted| !decrypted.is_empty())
    }) else {
        return Err(laravel::abort_with(503, "Webhook secret is not configured."));
    };

    let body = request.content().map(|bytes| bytes.as_ref()).unwrap_or_default();
    let expected = format!("sha256={}", hmac_sha256_hex(secret.as_bytes(), body));
    let provided = request.header("X-Hub-Signature-256").unwrap_or_default();

    if !constant_time_eq(expected.as_bytes(), provided.as_bytes()) {
        return Err(laravel::abort_with(401, "Invalid signature."));
    }

    let event = request.header("X-GitHub-Event").unwrap_or_default().to_string();

    if event == "ping" {
        return Ok(Json(json!({ "message": "pong" })));
    }

    let payload: Value = serde_json::from_slice(body).unwrap_or(Value::Null);

    if event == "push" {
        return handle_push(&payload).await;
    }

    let action = payload.get("action").and_then(Value::as_str).unwrap_or_default();

    if event != "pull_request" || !REVIEWABLE_ACTIONS.contains(&action) {
        return Ok(Json(json!({ "message": "Ignored." })));
    }

    let pull_request = payload.get("pull_request").cloned().unwrap_or(Value::Null);

    if pull_request.get("draft").and_then(Value::as_bool) == Some(true) {
        return Ok(Json(json!({ "message": "Draft pull requests are not reviewed." })));
    }

    let pr_number = payload.get("number").and_then(Value::as_i64).unwrap_or_default() as i32;
    let head_sha = pull_request.get("head").and_then(|head| head.get("sha")).and_then(Value::as_str).unwrap_or("");
    let title = pull_request.get("title").and_then(Value::as_str).unwrap_or("Untitled pull request").to_string();
    let author =
        pull_request.get("user").and_then(|user| user.get("login")).and_then(Value::as_str).map(str::to_string);
    let html_url = pull_request.get("html_url").and_then(Value::as_str).map(str::to_string);
    let repository_id = payload.get("repository").and_then(|repo| repo.get("id")).map(|id| id.to_string());

    let Some(repository_id) = repository_id else {
        return Ok(Json(json!({ "message": "Ignored." })));
    };

    let repositories = ConnectedRepository::query()
        .filter(
            ConnectedRepository::provider.eq("github")
                & ConnectedRepository::external_id.eq(&repository_id)
                & ConnectedRepository::pr_reviews_enabled.eq(true),
        )
        .get()
        .await?;

    let mut queued = 0;

    for repository in repositories {
        let exists = PrReview::query()
            .filter(
                PrReview::connected_repository_id.eq(repository.id)
                    & PrReview::pr_number.eq(pr_number)
                    & PrReview::head_sha.eq(head_sha),
            )
            .exists()
            .await?;

        if exists {
            // A redelivered webhook finds the existing review and does nothing.
            continue;
        }

        let Some(project) = Project::find(repository.project_id).await? else {
            continue;
        };

        let review = create!(PrReview {
            project: &project,
            repository: &repository,
            pr_number,
            title: title.clone(),
            author: author.clone(),
            head_sha: head_sha.to_string(),
            html_url: html_url.clone(),
            status: "queued".to_string(),
        })
        .await?;

        RunPrReview { review }.dispatch().await?;
        queued += 1;
    }

    Ok(Json(json!({ "message": "Accepted.", "queued": queued })))
}

/// Queues a Code Scan for every repository that opted in to auto-scan-on-push, when the push
/// lands on the repository's default branch (a feature-branch push doesn't trigger one — that's
/// what PR Reviews is for). Skips a repository that already has a scan queued or running, the
/// same guard the manual "Scan" button uses, so a flurry of pushes can't pile up overlapping scans.
async fn handle_push(payload: &Value) -> laravel::Result<Json<Value>> {
    if payload.get("deleted").and_then(Value::as_bool) == Some(true) {
        return Ok(Json(json!({ "message": "Ignored." })));
    }

    let repository_payload = payload.get("repository").cloned().unwrap_or(Value::Null);
    let default_branch = repository_payload.get("default_branch").and_then(Value::as_str).unwrap_or("main");
    let pushed_ref = payload.get("ref").and_then(Value::as_str).unwrap_or_default();

    if pushed_ref != format!("refs/heads/{default_branch}") {
        return Ok(Json(json!({ "message": "Ignored (not the default branch)." })));
    }

    let Some(repository_id) = repository_payload.get("id").map(|id| id.to_string()) else {
        return Ok(Json(json!({ "message": "Ignored." })));
    };

    let repositories = ConnectedRepository::query()
        .filter(
            ConnectedRepository::provider.eq("github")
                & ConnectedRepository::external_id.eq(&repository_id)
                & ConnectedRepository::auto_scan_on_push.eq(true),
        )
        .get()
        .await?;

    let mut queued = 0;

    for repository in repositories {
        let in_progress = RepoScan::query()
            .filter(
                RepoScan::connected_repository_id.eq(repository.id)
                    & (RepoScan::status.eq("queued") | RepoScan::status.eq("running")),
            )
            .exists()
            .await?;

        if in_progress {
            continue;
        }

        let Some(project) = Project::find(repository.project_id).await? else {
            continue;
        };

        let scan = create!(RepoScan { project: &project, repository: &repository, status: "queued".to_string() }).await?;

        RunRepoScan { scan }.dispatch().await?;
        queued += 1;
    }

    Ok(Json(json!({ "message": "Accepted.", "queued": queued })))
}

fn hmac_sha256_hex(key: &[u8], message: &[u8]) -> String {
    const BLOCK_SIZE: usize = 64;

    let mut block_key = [0u8; BLOCK_SIZE];

    if key.len() > BLOCK_SIZE {
        let hashed = Sha256::digest(key);
        block_key[..hashed.len()].copy_from_slice(&hashed);
    } else {
        block_key[..key.len()].copy_from_slice(key);
    }

    let mut inner_pad = [0x36u8; BLOCK_SIZE];
    let mut outer_pad = [0x5cu8; BLOCK_SIZE];

    for i in 0..BLOCK_SIZE {
        inner_pad[i] ^= block_key[i];
        outer_pad[i] ^= block_key[i];
    }

    let mut inner_hasher = Sha256::new();
    inner_hasher.update(inner_pad);
    inner_hasher.update(message);
    let inner_digest = inner_hasher.finalize();

    let mut outer_hasher = Sha256::new();
    outer_hasher.update(outer_pad);
    outer_hasher.update(inner_digest);
    let digest = outer_hasher.finalize();

    let mut hex = String::with_capacity(digest.len() * 2);
    for byte in digest {
        hex.push_str(&format!("{byte:02x}"));
    }

    hex
}

fn constant_time_eq(a: &[u8], b: &[u8]) -> bool {
    if a.len() != b.len() {
        return false;
    }

    let mut diff = 0u8;
    for (x, y) in a.iter().zip(b.iter()) {
        diff |= x ^ y;
    }

    diff == 0
}
