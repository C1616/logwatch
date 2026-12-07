use std::collections::{HashMap, HashSet};

use laravel::model::{create, update};
use laravel::time::Timestamp;
use sha2::{Digest, Sha256};

use crate::jobs::NotifyFinding;
use crate::models::{Finding, FindingActivity};

/// Severities worth emailing the team about the moment they appear — medium/low findings pile up
/// too fast to notify on every one without becoming noise.
fn is_notable(severity: &str) -> bool {
    matches!(severity, "critical" | "high")
}

/// A single scanner's raw result, source-agnostic: `rule` is "what" (a scanner rule id, or a
/// dependency vulnerability id) and `file` is "where" (a file path, or a package name) — together
/// they define the finding's identity. Line number is kept for display but deliberately left out
/// of that identity, since it drifts between commits as unrelated lines are added or removed
/// above it; without that, every unrelated edit to a file would "fix" and "reopen" the same
/// finding over and over.
///
/// A real limitation this accepts: the same rule firing twice in one file (two separate hardcoded
/// secrets, say) collapses into one finding rather than two. Precise per-location identity would
/// need normalizing the surrounding code itself (an AST or snippet hash), which is out of scope
/// for the pattern-based scanners this engine serves today.
#[derive(Clone, serde::Serialize)]
pub struct RawFinding {
    pub category: String,
    pub severity: String,
    pub title: String,
    pub detail: String,
    pub evidence: Option<String>,
    pub remediation: String,
    pub rule: String,
    pub file: Option<String>,
    pub line: Option<i32>,
    /// How reliable this specific detection is (high/medium/low), independent of severity.
    pub confidence: String,
    /// A real, industry-standard CVSS base score — only ever set from a scanner that actually
    /// computed or reported one (Grype, OSV.dev), never invented. `None` for pattern-based
    /// findings (Semgrep, Gitleaks, the native scanners, Trivy), which have no CVE/CVSS concept.
    pub cvss_score: Option<f32>,
    pub cvss_vector: Option<String>,
}

fn fingerprint(connected_repository_id: i64, source: &str, rule: &str, file: Option<&str>) -> String {
    let mut hasher = Sha256::new();
    hasher.update(connected_repository_id.to_string().as_bytes());
    hasher.update(b":");
    hasher.update(source.as_bytes());
    hasher.update(b":");
    hasher.update(rule.as_bytes());
    hasher.update(b":");
    hasher.update(file.unwrap_or("").as_bytes());

    let digest = hasher.finalize();
    let mut hex = String::with_capacity(digest.len() * 2);
    for byte in digest {
        hex.push_str(&format!("{byte:02x}"));
    }

    hex
}

/// Reconciles one scanner's exhaustive result for a repository against the central findings
/// table: creates a finding the first time its fingerprint is seen, bumps `last_seen_at` and
/// `occurrences_count` on one already known (reopening it if it had been marked fixed), and marks
/// any previously open/confirmed/reopened finding of this same (repository, source) that no
/// longer appears as fixed. A finding a human marked `accepted` or `false_positive` is left alone
/// either way — it's still touched (so "last seen" stays accurate) but never silently resurfaced
/// or auto-closed.
///
/// `raw` must be the *complete* result of one full scan of this repository for this source — not
/// a partial result — since anything of this (repository, source) not present in `raw` is
/// considered fixed. A PR review (which only ever sees a diff, never the whole repository) must
/// not call this; see `record_partial` instead.
pub async fn reconcile(
    project_id: i64,
    connected_repository_id: i64,
    source: &str,
    raw: Vec<RawFinding>,
) -> laravel::Result<()> {
    let mut by_fingerprint: HashMap<String, RawFinding> = HashMap::new();
    for item in raw {
        let fp = fingerprint(connected_repository_id, source, &item.rule, item.file.as_deref());
        by_fingerprint.entry(fp).or_insert(item);
    }

    let existing = Finding::query()
        .filter(Finding::connected_repository_id.eq(connected_repository_id) & Finding::source.eq(source))
        .get()
        .await?;

    let existing_by_fingerprint: HashMap<&str, &Finding> = existing
        .iter()
        .map(|finding| (finding.fingerprint.as_str(), finding))
        .collect();

    let now = laravel::now().timestamp();

    for (fingerprint, item) in &by_fingerprint {
        match existing_by_fingerprint.get(fingerprint.as_str()) {
            Some(finding) => touch(finding, item, now).await?,
            None => {
                let finding = create!(Finding {
                    project_id,
                    connected_repository_id,
                    source: source.to_string(),
                    fingerprint: fingerprint.clone(),
                    rule: item.rule.clone(),
                    category: item.category.clone(),
                    severity: item.severity.clone(),
                    title: item.title.clone(),
                    detail: item.detail.clone(),
                    evidence: item.evidence.clone(),
                    remediation: item.remediation.clone(),
                    file: item.file.clone(),
                    line: item.line,
                    status: "open".to_string(),
                    occurrences_count: 1,
                    first_seen_at: now,
                    last_seen_at: now,
                    confidence: item.confidence.clone(),
                    cvss_score: item.cvss_score,
                    cvss_vector: item.cvss_vector.clone(),
                })
                .await?;

                if is_notable(&finding.severity) {
                    NotifyFinding {
                        finding_id: finding.id,
                        event: "new".to_string(),
                    }
                    .dispatch()
                    .await?;
                }
            }
        }
    }

    let seen: HashSet<&str> = by_fingerprint.keys().map(String::as_str).collect();

    for finding in &existing {
        if seen.contains(finding.fingerprint.as_str()) {
            continue;
        }

        if matches!(finding.status.as_str(), "open" | "confirmed" | "reopened") {
            close_as_fixed(finding, now).await?;
        }
    }

    Ok(())
}

/// Links a partial result (a PR's diff, which only ever covers some of a repository's files)
/// into the central findings table without the fixed-detection pass `reconcile` does — a file
/// the diff doesn't touch says nothing about whether its findings still exist.
pub async fn record_partial(
    project_id: i64,
    connected_repository_id: i64,
    source: &str,
    raw: &[RawFinding],
) -> laravel::Result<()> {
    let existing = Finding::query()
        .filter(Finding::connected_repository_id.eq(connected_repository_id) & Finding::source.eq(source))
        .get()
        .await?;

    let existing_by_fingerprint: HashMap<&str, &Finding> = existing
        .iter()
        .map(|finding| (finding.fingerprint.as_str(), finding))
        .collect();

    let now = laravel::now().timestamp();
    let mut seen = HashSet::new();

    for item in raw {
        let fingerprint = fingerprint(connected_repository_id, source, &item.rule, item.file.as_deref());
        if !seen.insert(fingerprint.clone()) {
            continue;
        }

        match existing_by_fingerprint.get(fingerprint.as_str()) {
            Some(finding) => touch(finding, item, now).await?,
            None => {
                let finding = create!(Finding {
                    project_id,
                    connected_repository_id,
                    source: source.to_string(),
                    fingerprint,
                    rule: item.rule.clone(),
                    category: item.category.clone(),
                    severity: item.severity.clone(),
                    title: item.title.clone(),
                    detail: item.detail.clone(),
                    evidence: item.evidence.clone(),
                    remediation: item.remediation.clone(),
                    file: item.file.clone(),
                    line: item.line,
                    status: "open".to_string(),
                    occurrences_count: 1,
                    first_seen_at: now,
                    last_seen_at: now,
                    confidence: item.confidence.clone(),
                    cvss_score: item.cvss_score,
                    cvss_vector: item.cvss_vector.clone(),
                })
                .await?;

                if is_notable(&finding.severity) {
                    NotifyFinding {
                        finding_id: finding.id,
                        event: "new".to_string(),
                    }
                    .dispatch()
                    .await?;
                }
            }
        }
    }

    Ok(())
}

async fn touch(existing: &Finding, item: &RawFinding, now: Timestamp) -> laravel::Result<()> {
    let Some(mut finding) = Finding::find(existing.id).await? else {
        return Ok(());
    };

    let was_fixed = finding.status == "fixed";
    let next_status = if was_fixed {
        "reopened".to_string()
    } else {
        finding.status.clone()
    };
    let next_resolved_at = if was_fixed { None } else { finding.resolved_at };
    let occurrences_count = finding.occurrences_count + 1;

    update!(finding {
        last_seen_at: now,
        occurrences_count: occurrences_count,
        severity: item.severity.clone(),
        line: item.line,
        status: next_status,
        resolved_at: next_resolved_at,
        confidence: item.confidence.clone(),
        cvss_score: item.cvss_score,
        cvss_vector: item.cvss_vector.clone(),
    })
    .await?;

    if was_fixed {
        log_activity(
            finding.id,
            None,
            "status_change",
            "Detected again after being marked fixed — reopened.".to_string(),
        )
        .await?;
        NotifyFinding {
            finding_id: finding.id,
            event: "reopened".to_string(),
        }
        .dispatch()
        .await?;
    }

    Ok(())
}

async fn close_as_fixed(existing: &Finding, now: Timestamp) -> laravel::Result<()> {
    let Some(mut finding) = Finding::find(existing.id).await? else {
        return Ok(());
    };

    update!(finding {
        status: "fixed".to_string(),
        resolved_at: Some(now)
    })
    .await?;
    log_activity(
        finding.id,
        None,
        "status_change",
        "No longer detected by the scanner — marked fixed.".to_string(),
    )
    .await?;

    if is_notable(&finding.severity) {
        NotifyFinding {
            finding_id: finding.id,
            event: "fixed".to_string(),
        }
        .dispatch()
        .await?;
    }

    Ok(())
}

async fn log_activity(
    finding_id: i64,
    user_id: Option<i64>,
    activity_type: &str,
    content: String,
) -> laravel::Result<()> {
    create!(FindingActivity {
        finding_id,
        user_id,
        r#type: activity_type.to_string(),
        content
    })
    .await?;

    Ok(())
}
