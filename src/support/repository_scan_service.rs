use std::collections::HashMap;

use laravel::db::{self, col};
use laravel::model::create;
use laravel::time::Timestamp;

use crate::jobs::{RunCodeqlScan, RunContainerScan, RunRepoScan, RunSecretScan, RunSupplyChainScan};
use crate::models::{CodeqlScan, ConnectedRepository, ContainerScan, Project, RepoScan, SecretScan, SupplyChainScan};

/// One scanner a repository can be told to run — shared between the "Scan now" picker, the
/// push/PR webhook triggers, and the daily/weekly scheduler, so every trigger path queues scans
/// through the exact same guarded logic.
///
/// CodeQL is deliberately *not* one of these: it's an additional engine inside Code Scans (SAST),
/// not a separate user-facing scanner — selecting/triggering `Code` also best-effort queues a
/// CodeQL run (see `queue_codeql_alongside_code` below), the same way Code Scans already runs the
/// native scanner, Semgrep and Gitleaks together under one "Code" choice.
#[derive(Clone, Copy, PartialEq, Eq, Hash)]
pub enum Scanner {
    Code,
    Secrets,
    SupplyChain,
    Container,
}

impl Scanner {
    pub fn parse(value: &str) -> Option<Self> {
        match value {
            "code" => Some(Self::Code),
            "secrets" => Some(Self::Secrets),
            "supply_chain" => Some(Self::SupplyChain),
            "container" => Some(Self::Container),
            _ => None,
        }
    }

    pub const ALL: [Scanner; 4] = [Self::Code, Self::Secrets, Self::SupplyChain, Self::Container];
}

/// Queues one scanner for a repository, unless one of its scans is already queued or running.
/// Returns whether it was actually queued, so a caller running several scanners (or a scheduled
/// job running over many repositories) can report what it skipped.
pub async fn queue(
    project: &Project,
    repository: &ConnectedRepository,
    scanner: Scanner,
    triggered_by: &str,
) -> laravel::Result<bool> {
    match scanner {
        Scanner::Code => {
            if RepoScan::query()
                .filter(
                    RepoScan::connected_repository_id.eq(repository.id)
                        & (RepoScan::status.eq("queued") | RepoScan::status.eq("running")),
                )
                .exists()
                .await?
            {
                return Ok(false);
            }

            let scan = create!(RepoScan {
                project: project,
                repository: repository,
                status: "queued".to_string(),
                triggered_by: triggered_by.to_string(),
            })
            .await?;

            RunRepoScan { scan }.dispatch().await?;

            // CodeQL is disabled for now: its own hard-coded minimum heap (2048MB, enforced by
            // CodeQL itself regardless of the `--ram` flag passed to it) exceeds this box's
            // entire 1.9GB of RAM, so every attempt fails partway through query evaluation rather
            // than completing — which only pollutes the repository's status with a false
            // "Scan failed" even when Code/Secrets/Supply Chain/Container all genuinely passed.
            // Re-enable by restoring this call once the server has more memory to work with.
            // let _ = queue_codeql_alongside_code(project, repository, triggered_by).await;
        }
        Scanner::Secrets => {
            if SecretScan::query()
                .filter(
                    SecretScan::connected_repository_id.eq(repository.id)
                        & (SecretScan::status.eq("queued") | SecretScan::status.eq("running")),
                )
                .exists()
                .await?
            {
                return Ok(false);
            }

            let scan = create!(SecretScan {
                project: project,
                repository: repository,
                status: "queued".to_string(),
                triggered_by: triggered_by.to_string(),
            })
            .await?;

            RunSecretScan { scan }.dispatch().await?;
        }
        Scanner::SupplyChain => {
            if SupplyChainScan::query()
                .filter(
                    SupplyChainScan::connected_repository_id.eq(repository.id)
                        & (SupplyChainScan::status.eq("queued") | SupplyChainScan::status.eq("running")),
                )
                .exists()
                .await?
            {
                return Ok(false);
            }

            let scan = create!(SupplyChainScan {
                project: project,
                repository: repository,
                status: "queued".to_string(),
                triggered_by: triggered_by.to_string(),
            })
            .await?;

            RunSupplyChainScan { scan }.dispatch().await?;
        }
        Scanner::Container => {
            if ContainerScan::query()
                .filter(
                    ContainerScan::connected_repository_id.eq(repository.id)
                        & (ContainerScan::status.eq("queued") | ContainerScan::status.eq("running")),
                )
                .exists()
                .await?
            {
                return Ok(false);
            }

            let scan = create!(ContainerScan {
                project: project,
                repository: repository,
                status: "queued".to_string(),
                triggered_by: triggered_by.to_string(),
            })
            .await?;

            RunContainerScan { scan }.dispatch().await?;
        }
    }

    Ok(true)
}

/// CodeQL's own queue, called from inside `Scanner::Code` rather than exposed as a scanner a
/// caller can pick on its own. Checked globally, not per-repository: CodeQL's database-build step
/// is heavy enough on this small, shared box that two of them running at once (even for different
/// repositories) is the actual resource risk, not just two scans of the same repository
/// overlapping — so if one is already queued or running anywhere, this one is skipped outright.
///
/// Currently unused — its call site above is commented out because CodeQL's own 2048MB minimum
/// heap exceeds this box's entire RAM (see that comment). Kept ready to re-enable with a one-line
/// change once the server has more memory.
#[allow(dead_code)]
async fn queue_codeql_alongside_code(
    project: &Project,
    repository: &ConnectedRepository,
    triggered_by: &str,
) -> laravel::Result<bool> {
    if CodeqlScan::query()
        .filter(CodeqlScan::status.eq("queued") | CodeqlScan::status.eq("running"))
        .exists()
        .await?
    {
        return Ok(false);
    }

    let scan = create!(CodeqlScan {
        project: project,
        repository: repository,
        status: "queued".to_string(),
        triggered_by: triggered_by.to_string(),
    })
    .await?;

    RunCodeqlScan { scan }.dispatch().await?;

    Ok(true)
}

/// The most recent `created_at` across all four scan types for a repository — a single "last
/// scanned" value regardless of which scanner last ran.
pub async fn last_scanned_at(connected_repository_id: i64) -> laravel::Result<Option<Timestamp>> {
    let mut latest: Option<Timestamp> = None;

    if let Some(scan) = RepoScan::query()
        .filter(RepoScan::connected_repository_id.eq(connected_repository_id))
        .latest(RepoScan::id)
        .first()
        .await?
    {
        latest = Some(scan.created_at);
    }

    if let Some(scan) = SupplyChainScan::query()
        .filter(SupplyChainScan::connected_repository_id.eq(connected_repository_id))
        .latest(SupplyChainScan::id)
        .first()
        .await?
    {
        latest = latest.map_or(Some(scan.created_at), |current| {
            Some(if scan.created_at > current {
                scan.created_at
            } else {
                current
            })
        });
    }

    if let Some(scan) = ContainerScan::query()
        .filter(ContainerScan::connected_repository_id.eq(connected_repository_id))
        .latest(ContainerScan::id)
        .first()
        .await?
    {
        latest = latest.map_or(Some(scan.created_at), |current| {
            Some(if scan.created_at > current {
                scan.created_at
            } else {
                current
            })
        });
    }

    if let Some(scan) = SecretScan::query()
        .filter(SecretScan::connected_repository_id.eq(connected_repository_id))
        .latest(SecretScan::id)
        .first()
        .await?
    {
        latest = latest.map_or(Some(scan.created_at), |current| {
            Some(if scan.created_at > current {
                scan.created_at
            } else {
                current
            })
        });
    }

    if let Some(scan) = CodeqlScan::query()
        .filter(CodeqlScan::connected_repository_id.eq(connected_repository_id))
        .latest(CodeqlScan::id)
        .first()
        .await?
    {
        latest = latest.map_or(Some(scan.created_at), |current| {
            Some(if scan.created_at > current {
                scan.created_at
            } else {
                current
            })
        });
    }

    Ok(latest)
}

/// Whether any of the four scan types has run for this repository within the last `days` days —
/// used to decide whether a weekly auto-scan is due, without needing `Timestamp` arithmetic in
/// Rust (the comparison runs in SQL instead).
pub async fn scanned_within_days(connected_repository_id: i64, days: i64) -> laravel::Result<bool> {
    for table_name in [
        "repo_scans",
        "supply_chain_scans",
        "container_scans",
        "secret_scans",
        "codeql_scans",
    ] {
        let exists = db::table(table_name)
            .filter(
                col("connected_repository_id").eq(connected_repository_id)
                    & col("created_at").ge(db::raw!("DATE_SUB(NOW(), INTERVAL {days} DAY)")),
            )
            .exists()
            .await?;

        if exists {
            return Ok(true);
        }
    }

    Ok(false)
}

/// Open (open/confirmed/reopened) finding counts for every repository of a project, broken down
/// by source and keyed by `connected_repository_id` — the single source of truth both the
/// per-scanner labels ("Code (3)", "Secrets (4)", ...) and the consolidated "Findings" column on
/// the repositories table read, so the two can never disagree the way they would if one counted
/// each scan's own raw (non-deduplicated, possibly-stale) result snapshot instead.
pub async fn open_findings_breakdown(project_id: i64) -> laravel::Result<HashMap<i64, HashMap<String, i64>>> {
    #[derive(db::FromRow)]
    struct Row {
        connected_repository_id: i64,
        source: String,
        count: i64,
    }

    let rows: Vec<Row> = db::table("findings")
        .filter(
            col("project_id").eq(project_id)
                & (col("status").eq("open") | col("status").eq("confirmed") | col("status").eq("reopened")),
        )
        .select([
            col("connected_repository_id").alias("connected_repository_id"),
            col("source").alias("source"),
            col("id").count().alias("count"),
        ])
        .group_by([col("connected_repository_id"), col("source")])
        .get::<Row>()
        .await?;

    let mut breakdown: HashMap<i64, HashMap<String, i64>> = HashMap::new();
    for row in rows {
        breakdown
            .entry(row.connected_repository_id)
            .or_default()
            .insert(row.source, row.count);
    }

    Ok(breakdown)
}

/// The total open-finding count per repository — just the per-source breakdown above, summed, so
/// it's guaranteed to equal the sum of whatever per-scanner counts the UI shows next to it.
pub async fn open_findings_counts(project_id: i64) -> laravel::Result<HashMap<i64, i64>> {
    let breakdown = open_findings_breakdown(project_id).await?;

    Ok(breakdown
        .into_iter()
        .map(|(repository_id, by_source)| (repository_id, by_source.values().sum()))
        .collect())
}
