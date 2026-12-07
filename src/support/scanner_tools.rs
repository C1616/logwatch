use std::path::{Path, PathBuf};
use std::process::Stdio;
use std::time::Duration;

use serde::Deserialize;
use tokio::process::Command;
use tokio::time::timeout;

use crate::support::findings_engine::RawFinding;
use crate::support::github_app_client;
use crate::support::supply_chain_scanner::{self, OsvVulnDetail};

/// Longest a single external scanner (including the `git clone` before it) is allowed to run —
/// this box is small and shared with an unrelated app, so a runaway process on a huge repository
/// must not be able to starve everything else on it.
const TOOL_TIMEOUT: Duration = Duration::from_secs(240);

fn semgrep_bin() -> String {
    std::env::var("SEMGREP_BIN").unwrap_or_else(|_| "semgrep".to_string())
}

fn gitleaks_bin() -> String {
    std::env::var("GITLEAKS_BIN").unwrap_or_else(|_| "gitleaks".to_string())
}

fn osv_scanner_bin() -> String {
    std::env::var("OSV_SCANNER_BIN").unwrap_or_else(|_| "osv-scanner".to_string())
}

fn syft_bin() -> String {
    std::env::var("SYFT_BIN").unwrap_or_else(|_| "syft".to_string())
}

fn grype_bin() -> String {
    std::env::var("GRYPE_BIN").unwrap_or_else(|_| "grype".to_string())
}

fn trivy_bin() -> String {
    std::env::var("TRIVY_BIN").unwrap_or_else(|_| "trivy".to_string())
}

fn codeql_bin() -> String {
    std::env::var("CODEQL_BIN").unwrap_or_else(|_| "/opt/logwatch-tools/codeql/codeql".to_string())
}

/// CodeQL's database-build step is far heavier than the other tools here, so it gets its own,
/// longer allowance rather than sharing `TOOL_TIMEOUT`.
const CODEQL_TOOL_TIMEOUT: Duration = Duration::from_secs(20 * 60);

/// Passed to CodeQL's own `--ram` flag so its extractor and query evaluator target a budget that
/// leaves real headroom on this box's ~1.9GB total, rather than using whatever they find free.
const CODEQL_RAM_MB: &str = "768";

/// Below this much free memory, a CodeQL run is refused outright rather than started and left to
/// contend with MariaDB, the other services on this box, and the unrelated app sharing it.
const CODEQL_MIN_AVAILABLE_MB: u64 = 500;

/// Shallow-clones a repository's default branch into a fresh temporary directory, for tools
/// (Semgrep, Gitleaks, OSV-Scanner) that need an actual working tree on disk rather than the
/// file-by-file GitHub API reads the native scanners use. The caller must `cleanup` the returned
/// directory when done, success or not.
pub async fn clone_repository(installation_id: &str, full_name: &str) -> laravel::Result<PathBuf> {
    let url = github_app_client::clone_url(installation_id, full_name).await?;

    let dir = std::env::temp_dir().join(format!(
        "logwatch-scan-{}-{}",
        std::process::id(),
        laravel::now().timestamp().as_second()
    ));

    tokio::fs::create_dir_all(&dir)
        .await
        .map_err(|error| laravel::Error::msg(format!("Could not create a scan workspace: {error}")))?;

    let run = Command::new("git")
        .args(["clone", "--depth", "1", "--quiet", &url, "."])
        .current_dir(&dir)
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .output();

    let result = timeout(TOOL_TIMEOUT, run).await;

    match result {
        Ok(Ok(output)) if output.status.success() => Ok(dir),
        Ok(Ok(output)) => {
            cleanup(&dir).await;
            Err(laravel::Error::msg(format!(
                "Could not clone the repository: {}",
                redact_token(&String::from_utf8_lossy(&output.stderr))
            )))
        }
        Ok(Err(error)) => {
            cleanup(&dir).await;
            Err(laravel::Error::msg(format!("Could not run git: {error}")))
        }
        Err(_) => {
            cleanup(&dir).await;
            Err(laravel::Error::msg("Cloning the repository timed out."))
        }
    }
}

/// Clones a repository and checks out one specific commit (a pull request's head SHA), rather
/// than just the default branch — `git clone` alone can't target an arbitrary commit, so this
/// does the equivalent by hand: an empty repo, a remote, a depth-1 fetch of just that commit, and
/// a checkout of it.
pub async fn clone_repository_at(installation_id: &str, full_name: &str, sha: &str) -> laravel::Result<PathBuf> {
    let url = github_app_client::clone_url(installation_id, full_name).await?;

    let dir = std::env::temp_dir().join(format!(
        "logwatch-pr-scan-{}-{}",
        std::process::id(),
        laravel::now().timestamp().as_second()
    ));

    tokio::fs::create_dir_all(&dir)
        .await
        .map_err(|error| laravel::Error::msg(format!("Could not create a scan workspace: {error}")))?;

    let steps: [&[&str]; 3] = [
        &["init", "--quiet", "."],
        &["fetch", "--quiet", "--depth", "1", &url, sha],
        &["checkout", "--quiet", "FETCH_HEAD"],
    ];

    for args in steps {
        let run = Command::new("git")
            .args(args)
            .current_dir(&dir)
            .stdout(Stdio::null())
            .stderr(Stdio::piped())
            .output();

        match timeout(TOOL_TIMEOUT, run).await {
            Ok(Ok(output)) if output.status.success() => continue,
            Ok(Ok(output)) => {
                cleanup(&dir).await;
                return Err(laravel::Error::msg(format!(
                    "Could not check out {sha}: {}",
                    redact_token(&String::from_utf8_lossy(&output.stderr))
                )));
            }
            Ok(Err(error)) => {
                cleanup(&dir).await;
                return Err(laravel::Error::msg(format!("Could not run git: {error}")));
            }
            Err(_) => {
                cleanup(&dir).await;
                return Err(laravel::Error::msg("Checking out the pull request's commit timed out."));
            }
        }
    }

    Ok(dir)
}

pub async fn cleanup(dir: &Path) {
    let _ = tokio::fs::remove_dir_all(dir).await;
}

/// Keeps only findings in one of `files` — used to judge a pull request on the files it actually
/// touches, the same principle the diff-based native scanner follows, rather than flagging every
/// pre-existing issue Semgrep or Gitleaks finds anywhere else in the repository.
pub fn filter_by_files(findings: Vec<RawFinding>, files: &std::collections::HashSet<String>) -> Vec<RawFinding> {
    findings
        .into_iter()
        .filter(|finding| finding.file.as_deref().is_some_and(|file| files.contains(file)))
        .collect()
}

/// Strips the `x-access-token:...@` credential out of a URL that might appear in a tool's error
/// output, so a clone failure never leaks the installation token into a stored scan error.
fn redact_token(text: &str) -> String {
    let Some(start) = text.find("x-access-token:") else {
        return text.to_string();
    };
    let Some(at) = text[start..].find('@') else {
        return text.to_string();
    };

    let mut redacted = text.to_string();
    redacted.replace_range(start + "x-access-token:".len()..start + at, "***");
    redacted
}

fn truncate(text: &str, max_chars: usize) -> String {
    let trimmed = text.trim();

    if trimmed.chars().count() <= max_chars {
        trimmed.to_string()
    } else {
        format!("{}…", trimmed.chars().take(max_chars).collect::<String>())
    }
}

/// Keeps the *end* of a long message rather than the start — for tools like CodeQL that print a
/// multi-stage progress log before the actual error, where `truncate` would keep only "still
/// loading query packs" and throw away the one line that says why it actually failed.
fn truncate_tail(text: &str, max_chars: usize) -> String {
    let trimmed = text.trim();
    let char_count = trimmed.chars().count();

    if char_count <= max_chars {
        trimmed.to_string()
    } else {
        format!("…{}", trimmed.chars().skip(char_count - max_chars).collect::<String>())
    }
}

#[derive(Default, Deserialize)]
struct SemgrepOutput {
    #[serde(default)]
    results: Vec<SemgrepResult>,
}

#[derive(Deserialize)]
struct SemgrepResult {
    check_id: String,
    path: String,
    start: SemgrepPos,
    extra: SemgrepExtra,
}

#[derive(Deserialize)]
struct SemgrepPos {
    line: i64,
}

#[derive(Deserialize)]
struct SemgrepExtra {
    message: String,
    #[serde(default)]
    severity: String,
    #[serde(default)]
    lines: String,
    #[serde(default)]
    metadata: SemgrepMetadata,
}

#[derive(Default, Deserialize)]
struct SemgrepMetadata {
    confidence: Option<String>,
}

/// A best-effort security-domain guess from a rule's id and/or tags — Semgrep's check ids and
/// CodeQL's rule ids/CWE tags both tend to name their category plainly in dotted/slashed text
/// (for example `python.django.security.injection.sql-injection`, `js/sql-injection`,
/// `external/cwe/cwe-089`), so both scanners share this one heuristic rather than each keeping
/// their own copy. Not a guarantee every rule names its category this plainly.
fn category_from_text(check_id: &str) -> &'static str {
    let lower = check_id.to_lowercase();

    if lower.contains("secret") || lower.contains("hardcoded") || lower.contains("credential") {
        "secrets"
    } else if lower.contains("sql")
        || lower.contains("injection")
        || lower.contains("command")
        || lower.contains("eval")
    {
        "injection"
    } else if lower.contains("ssrf") {
        "ssrf"
    } else if lower.contains("xss") {
        "xss"
    } else if lower.contains("deserial") || lower.contains("pickle") || lower.contains("unmarshal") {
        "deserialization"
    } else if lower.contains("crypto")
        || lower.contains("tls")
        || lower.contains("ssl")
        || lower.contains("cipher")
        || lower.contains("hash")
    {
        "cryptography"
    } else if lower.contains("auth") {
        if lower.contains("authz") || lower.contains("access-control") || lower.contains("permission") {
            "authorization"
        } else {
            "authentication"
        }
    } else if lower.contains("path-traversal") || lower.contains("file") {
        "file_security"
    } else {
        "misconfiguration"
    }
}

/// Runs Semgrep's curated security rulesets against a cloned repository's working tree. Bounded
/// to one job and a modest memory ceiling, since this runs on a small shared server.
pub async fn run_semgrep(repo_path: &Path) -> laravel::Result<Vec<RawFinding>> {
    let run = Command::new(semgrep_bin())
        .args([
            "--config",
            "p/security-audit",
            "--config",
            "p/secrets",
            "--json",
            "--quiet",
            "--timeout",
            "30",
            "--max-memory",
            "768",
            "--jobs",
            "1",
            ".",
        ])
        .current_dir(repo_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .output();

    let output = timeout(TOOL_TIMEOUT, run)
        .await
        .map_err(|_| laravel::Error::msg("Semgrep timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run semgrep: {error}")))?;

    let parsed: SemgrepOutput = serde_json::from_slice(&output.stdout).unwrap_or_default();

    Ok(parsed
        .results
        .into_iter()
        .map(|result| {
            let severity = match result.extra.severity.as_str() {
                "ERROR" => "high",
                "WARNING" => "medium",
                _ => "low",
            };

            let title = result.check_id.rsplit('.').next().unwrap_or(&result.check_id).replace(['-', '_'], " ");
            let category = category_from_text(&result.check_id).to_string();
            let confidence = result.extra.metadata.confidence.map(|value| value.to_lowercase()).unwrap_or_else(|| "medium".to_string());

            RawFinding {
                category,
                severity: severity.to_string(),
                title: format!("Semgrep: {title}"),
                detail: result.extra.message,
                evidence: (!result.extra.lines.is_empty()).then(|| truncate(&result.extra.lines, 200)),
                remediation: "Review the matched code against Semgrep's rule guidance for this check and adjust it to avoid the risky pattern."
                    .to_string(),
                rule: format!("semgrep:{}", result.check_id),
                file: Some(result.path),
                line: Some(result.start.line as i32),
                confidence,
                cvss_score: None,
                cvss_vector: None,
            }
        })
        .collect())
}

#[derive(Deserialize)]
struct GitleaksFinding {
    #[serde(rename = "RuleID", default)]
    rule_id: String,
    #[serde(rename = "Description", default)]
    description: String,
    #[serde(rename = "File", default)]
    file: String,
    #[serde(rename = "StartLine", default)]
    start_line: i64,
    #[serde(rename = "Secret", default)]
    secret: String,
}

/// Runs Gitleaks against a cloned repository's *current* working tree (not its history — the
/// repository's own secret-history scan already walks past commits) for exposed credentials.
pub async fn run_gitleaks(repo_path: &Path) -> laravel::Result<Vec<RawFinding>> {
    let report_path = repo_path.join(".logwatch-gitleaks-report.json");

    let run = Command::new(gitleaks_bin())
        .args([
            "detect",
            "--no-git",
            "--source",
            ".",
            "--report-format",
            "json",
            "--report-path",
            ".logwatch-gitleaks-report.json",
            "--exit-code",
            "0",
        ])
        .current_dir(repo_path)
        .stdout(Stdio::null())
        .stderr(Stdio::null())
        .output();

    timeout(TOOL_TIMEOUT, run)
        .await
        .map_err(|_| laravel::Error::msg("Gitleaks timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run gitleaks: {error}")))?;

    let Ok(contents) = tokio::fs::read(&report_path).await else {
        // No report file means no leaks were found (gitleaks only writes one when it finds any).
        return Ok(Vec::new());
    };

    let findings: Vec<GitleaksFinding> = serde_json::from_slice(&contents).unwrap_or_default();

    Ok(findings
        .into_iter()
        .map(|finding| {
            let redacted: String = finding.secret.trim().chars().take(8).collect();

            RawFinding {
                category: "secrets".to_string(),
                severity: "critical".to_string(),
                title: format!("Gitleaks: {}", finding.rule_id.replace(['-', '_'], " ")),
                detail: finding.description,
                evidence: Some(format!("{redacted}…[redacted]")),
                remediation: "Rotate this credential immediately and remove it from the codebase, loading it from an environment variable or secret manager instead.".to_string(),
                rule: format!("gitleaks:{}", finding.rule_id),
                file: Some(finding.file),
                line: Some(finding.start_line as i32),
                confidence: "high".to_string(),
                cvss_score: None,
                cvss_vector: None,
            }
        })
        .collect())
}

#[derive(Default, Deserialize)]
struct OsvScannerOutput {
    #[serde(default)]
    results: Vec<OsvScannerResult>,
}

#[derive(Deserialize)]
struct OsvScannerResult {
    #[serde(default)]
    packages: Vec<OsvScannerPackage>,
}

#[derive(Deserialize)]
struct OsvScannerPackage {
    package: OsvScannerPackageInfo,
    #[serde(default)]
    vulnerabilities: Vec<OsvVulnDetail>,
}

#[derive(Deserialize)]
struct OsvScannerPackageInfo {
    name: String,
    version: String,
    ecosystem: String,
}

/// Runs the real OSV-Scanner CLI against a cloned repository's lockfiles — covering every
/// ecosystem it recognizes, rather than just the hand-parsed lockfile formats
/// `supply_chain_scanner` supports. Reuses that module's exact severity/fixed-version logic,
/// since both read the same OSV vulnerability schema.
pub async fn run_osv_scanner(repo_path: &Path) -> laravel::Result<Vec<RawFinding>> {
    let run = Command::new(osv_scanner_bin())
        .args(["--format", "json", "--recursive", "."])
        .current_dir(repo_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .output();

    // osv-scanner exits non-zero when it finds vulnerabilities, so success isn't checked — only
    // that its JSON parses.
    let output = timeout(TOOL_TIMEOUT, run)
        .await
        .map_err(|_| laravel::Error::msg("OSV-Scanner timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run osv-scanner: {error}")))?;

    let parsed: OsvScannerOutput = serde_json::from_slice(&output.stdout).unwrap_or_default();

    let mut findings = Vec::new();

    for result in parsed.results {
        for package in result.packages {
            for vuln in package.vulnerabilities {
                let severity = supply_chain_scanner::severity_of(&vuln);
                let fixed_in = supply_chain_scanner::fixed_version(&vuln, &package.package.name);
                let id = vuln.id.clone().unwrap_or_default();

                let remediation = match &fixed_in {
                    Some(version) => format!("Upgrade {} to {version} or later.", package.package.name),
                    None => format!(
                        "No fixed version is published yet for {} — track the advisory for an update.",
                        package.package.name
                    ),
                };

                findings.push(RawFinding {
                    category: "dependency".to_string(),
                    severity,
                    title: format!("{} in {}", package.package.ecosystem, package.package.name),
                    detail: vuln.summary.clone().unwrap_or_default(),
                    evidence: Some(format!(
                        "{} {}@{}",
                        package.package.ecosystem, package.package.name, package.package.version
                    )),
                    remediation,
                    // Unprefixed, matching the native OSV.dev scanner's own `vulnerability.id` —
                    // the same advisory found by both converges on one central finding instead
                    // of two. Only the rare case with no resolvable id keeps a distinguishing
                    // prefix, since there's nothing to converge on anyway.
                    rule: if id.is_empty() {
                        format!("osv-unknown:{}", package.package.name)
                    } else {
                        id
                    },
                    file: Some(package.package.name.clone()),
                    line: None,
                    confidence: "high".to_string(),
                    cvss_score: None,
                    cvss_vector: supply_chain_scanner::cvss_vector_of(&vuln),
                });
            }
        }
    }

    Ok(findings)
}

/// Generates a CycloneDX SBOM for a cloned repository's working tree with Syft — the software
/// component inventory users can download, and the input Grype checks for vulnerabilities.
pub async fn run_syft(repo_path: &Path) -> laravel::Result<String> {
    let run = Command::new(syft_bin())
        .args(["dir:.", "-o", "cyclonedx-json", "--quiet"])
        .current_dir(repo_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .output();

    let output = timeout(TOOL_TIMEOUT, run)
        .await
        .map_err(|_| laravel::Error::msg("Syft timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run syft: {error}")))?;

    Ok(String::from_utf8_lossy(&output.stdout).into_owned())
}

#[derive(Default, Deserialize)]
struct GrypeOutput {
    #[serde(default)]
    matches: Vec<GrypeMatch>,
}

#[derive(Deserialize)]
struct GrypeMatch {
    vulnerability: GrypeVulnerability,
    artifact: GrypeArtifact,
}

#[derive(Deserialize)]
struct GrypeVulnerability {
    id: String,
    #[serde(default)]
    severity: String,
    #[serde(default)]
    description: String,
    fix: Option<GrypeFix>,
    /// Grype computes and reports a real CVSS base score itself — used as-is, never recomputed.
    #[serde(default)]
    cvss: Vec<GrypeCvss>,
}

#[derive(Deserialize)]
struct GrypeCvss {
    vector: String,
    metrics: GrypeCvssMetrics,
}

#[derive(Deserialize)]
struct GrypeCvssMetrics {
    #[serde(rename = "baseScore")]
    base_score: f32,
}

#[derive(Deserialize)]
struct GrypeFix {
    #[serde(default)]
    versions: Vec<String>,
}

#[derive(Deserialize)]
struct GrypeArtifact {
    name: String,
    version: String,
    #[serde(rename = "type")]
    kind: String,
}

/// Runs Grype against an already-generated SBOM — a second, independent vulnerability source
/// alongside OSV-Scanner's direct lockfile analysis, since the two draw on different data.
pub async fn run_grype(repo_path: &Path, sbom_json: &str) -> laravel::Result<Vec<RawFinding>> {
    let sbom_path = repo_path.join(".logwatch-sbom.json");
    tokio::fs::write(&sbom_path, sbom_json)
        .await
        .map_err(|error| laravel::Error::msg(format!("Could not write the SBOM for grype: {error}")))?;

    let run = Command::new(grype_bin())
        .args(["sbom:.logwatch-sbom.json", "-o", "json", "--quiet"])
        .current_dir(repo_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .output();

    let output = timeout(TOOL_TIMEOUT, run)
        .await
        .map_err(|_| laravel::Error::msg("Grype timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run grype: {error}")))?;

    let parsed: GrypeOutput = serde_json::from_slice(&output.stdout).unwrap_or_default();

    Ok(parsed
        .matches
        .into_iter()
        .map(|found| {
            let severity = match found.vulnerability.severity.to_lowercase().as_str() {
                "critical" => "critical",
                "high" => "high",
                "medium" => "medium",
                _ => "low",
            };

            let fixed_in = found.vulnerability.fix.and_then(|fix| fix.versions.into_iter().next());

            let remediation = match &fixed_in {
                Some(version) => format!("Upgrade {} to {version} or later.", found.artifact.name),
                None => format!(
                    "No fixed version is published yet for {} — track the advisory for an update.",
                    found.artifact.name
                ),
            };

            // Prefer a 3.x/4.x vector if more than one is reported; Grype's own base score comes
            // along with it, so this is a real computed CVSS score, not an invented one.
            let cvss = found
                .vulnerability
                .cvss
                .into_iter()
                .max_by(|a, b| a.metrics.base_score.total_cmp(&b.metrics.base_score));

            RawFinding {
                category: "dependency".to_string(),
                severity: severity.to_string(),
                title: format!("{} in {}", found.vulnerability.id, found.artifact.name),
                detail: found.vulnerability.description,
                evidence: Some(format!(
                    "{} {}@{}",
                    found.artifact.kind, found.artifact.name, found.artifact.version
                )),
                remediation,
                // Unprefixed, same reasoning as OSV-Scanner above — Grype's vulnerability ids are
                // the same GHSA/CVE advisory space the native scanner and OSV-Scanner both use.
                rule: found.vulnerability.id,
                file: Some(found.artifact.name),
                line: None,
                confidence: "high".to_string(),
                cvss_score: cvss.as_ref().map(|cvss| cvss.metrics.base_score),
                cvss_vector: cvss.map(|cvss| cvss.vector),
            }
        })
        .collect())
}

#[derive(Default, Deserialize)]
struct TrivyOutput {
    #[serde(default, rename = "Results")]
    results: Vec<TrivyResult>,
}

#[derive(Deserialize)]
struct TrivyResult {
    #[serde(default, rename = "Target")]
    target: String,
    #[serde(default, rename = "Misconfigurations")]
    misconfigurations: Vec<TrivyMisconfig>,
}

#[derive(Deserialize)]
struct TrivyMisconfig {
    #[serde(rename = "ID", default)]
    id: String,
    #[serde(rename = "Title", default)]
    title: String,
    #[serde(rename = "Description", default)]
    description: String,
    #[serde(rename = "Message", default)]
    message: String,
    #[serde(rename = "Severity", default)]
    severity: String,
    #[serde(rename = "Resolution", default)]
    resolution: String,
    #[serde(rename = "CauseMetadata", default)]
    cause_metadata: Option<TrivyCauseMetadata>,
}

#[derive(Default, Deserialize)]
struct TrivyCauseMetadata {
    #[serde(rename = "StartLine", default)]
    start_line: Option<i64>,
}

/// Runs Trivy's static configuration checker (Dockerfiles, Kubernetes manifests, Terraform —
/// whatever it recognizes) against a cloned repository's working tree. Unlike `trivy image`, this
/// needs no Docker daemon or registry access, matching this app's existing container-scanning
/// constraint.
pub async fn run_trivy_config(repo_path: &Path) -> laravel::Result<Vec<RawFinding>> {
    let run = Command::new(trivy_bin())
        .args([
            "config",
            "--format",
            "json",
            "--quiet",
            "--cache-dir",
            ".trivy-cache",
            ".",
        ])
        .current_dir(repo_path)
        .stdout(Stdio::piped())
        .stderr(Stdio::null())
        .output();

    let output = timeout(TOOL_TIMEOUT, run)
        .await
        .map_err(|_| laravel::Error::msg("Trivy timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run trivy: {error}")))?;

    let parsed: TrivyOutput = serde_json::from_slice(&output.stdout).unwrap_or_default();

    let mut findings = Vec::new();

    for result in parsed.results {
        for misconfig in result.misconfigurations {
            let severity = match misconfig.severity.to_uppercase().as_str() {
                "CRITICAL" => "critical",
                "HIGH" => "high",
                "MEDIUM" => "medium",
                _ => "low",
            };

            let detail = if misconfig.message.is_empty() {
                misconfig.description.clone()
            } else {
                misconfig.message.clone()
            };
            let remediation = if misconfig.resolution.is_empty() {
                "Review Trivy's finding and adjust the configuration accordingly.".to_string()
            } else {
                misconfig.resolution
            };

            findings.push(RawFinding {
                category: "container".to_string(),
                severity: severity.to_string(),
                title: format!("Trivy: {}", misconfig.title),
                detail,
                evidence: Some(misconfig.description),
                remediation,
                rule: format!("trivy:{}", misconfig.id),
                file: Some(result.target.clone()),
                line: misconfig
                    .cause_metadata
                    .and_then(|metadata| metadata.start_line)
                    .map(|line| line as i32),
                confidence: "high".to_string(),
                cvss_score: None,
                cvss_vector: None,
            });
        }
    }

    Ok(findings)
}

/// Reads `MemAvailable` from `/proc/meminfo` — Linux's own estimate of memory that could be freed
/// for a new process without swapping, which is what actually matters for deciding whether this
/// 1.9GB box has room for CodeQL right now, rather than raw "free" (which ignores reclaimable
/// cache) or total installed RAM.
fn available_memory_mb() -> Option<u64> {
    let contents = std::fs::read_to_string("/proc/meminfo").ok()?;

    contents.lines().find_map(|line| {
        let rest = line.strip_prefix("MemAvailable:")?;
        let kb: u64 = rest.trim().strip_suffix(" kB")?.trim().parse().ok()?;
        Some(kb / 1024)
    })
}

/// CodeQL's "no build" extraction mode covers JavaScript/TypeScript, Python and Ruby directly from
/// source. Compiled languages (Java, Go, C/C++, C#) need a real build step (autobuild or a manual
/// build command) this server has no toolchains for, so they're deliberately left unsupported
/// rather than attempted and likely failing (or worse, succeeding inconsistently).
fn detect_codeql_language(repo_path: &Path) -> Option<&'static str> {
    let has = |name: &str| repo_path.join(name).exists();

    if has("package.json") || has("tsconfig.json") {
        Some("javascript")
    } else if has("requirements.txt") || has("pyproject.toml") || has("setup.py") || has("Pipfile") {
        Some("python")
    } else if has("Gemfile") {
        Some("ruby")
    } else {
        None
    }
}

fn codeql_severity(security_severity: Option<&str>, level: &str) -> &'static str {
    if let Some(score) = security_severity.and_then(|value| value.parse::<f32>().ok()) {
        return if score >= 9.0 {
            "critical"
        } else if score >= 7.0 {
            "high"
        } else if score >= 4.0 {
            "medium"
        } else {
            "low"
        };
    }

    match level {
        "error" => "high",
        "warning" => "medium",
        _ => "low",
    }
}

fn codeql_confidence(precision: Option<&str>) -> String {
    match precision.unwrap_or("medium") {
        "very-high" | "high" => "high",
        "low" => "low",
        _ => "medium",
    }
    .to_string()
}

#[derive(Default, Deserialize)]
struct SarifOutput {
    #[serde(default)]
    runs: Vec<SarifRun>,
}

#[derive(Deserialize)]
struct SarifRun {
    tool: SarifTool,
    #[serde(default)]
    results: Vec<SarifResult>,
}

#[derive(Deserialize)]
struct SarifTool {
    driver: SarifDriver,
}

#[derive(Deserialize)]
struct SarifDriver {
    #[serde(default)]
    rules: Vec<SarifRule>,
}

#[derive(Deserialize)]
struct SarifRule {
    id: String,
    #[serde(default, rename = "shortDescription")]
    short_description: Option<SarifText>,
    #[serde(default)]
    properties: SarifRuleProperties,
}

#[derive(Deserialize)]
struct SarifText {
    text: String,
}

#[derive(Default, Deserialize)]
struct SarifRuleProperties {
    #[serde(default)]
    tags: Vec<String>,
    /// CodeQL's own query-level severity rating (roughly CVSS-scaled, 0–10) — used only to help
    /// pick our severity bucket below, never surfaced as `cvss_score`. It's a query author's
    /// rating, not a real CVSS score tied to a CVE, so labeling it as CVSS would be exactly the
    /// kind of invented-score-presented-as-industry-standard this app's risk scoring avoids.
    #[serde(default, rename = "security-severity")]
    security_severity: Option<String>,
    #[serde(default)]
    precision: Option<String>,
}

#[derive(Deserialize)]
struct SarifResult {
    #[serde(rename = "ruleId")]
    rule_id: String,
    #[serde(default)]
    level: Option<String>,
    message: SarifText,
    #[serde(default)]
    locations: Vec<SarifLocation>,
}

#[derive(Deserialize)]
struct SarifLocation {
    #[serde(rename = "physicalLocation")]
    physical_location: SarifPhysicalLocation,
}

#[derive(Deserialize)]
struct SarifPhysicalLocation {
    #[serde(rename = "artifactLocation")]
    artifact_location: SarifArtifactLocation,
    region: Option<SarifRegion>,
}

#[derive(Deserialize)]
struct SarifArtifactLocation {
    uri: String,
}

#[derive(Deserialize)]
struct SarifRegion {
    #[serde(rename = "startLine")]
    start_line: Option<i64>,
}

fn parse_codeql_sarif(bytes: &[u8]) -> Vec<RawFinding> {
    let parsed: SarifOutput = serde_json::from_slice(bytes).unwrap_or_default();
    let mut findings = Vec::new();

    for run in parsed.runs {
        let rules_by_id: std::collections::HashMap<&str, &SarifRule> = run
            .tool
            .driver
            .rules
            .iter()
            .map(|rule| (rule.id.as_str(), rule))
            .collect();

        for result in &run.results {
            let rule = rules_by_id.get(result.rule_id.as_str()).copied();

            let tags = rule.map(|rule| rule.properties.tags.join(" ")).unwrap_or_default();
            let security_severity = rule.and_then(|rule| rule.properties.security_severity.as_deref());
            let precision = rule.and_then(|rule| rule.properties.precision.as_deref());

            let severity = codeql_severity(security_severity, result.level.as_deref().unwrap_or("warning"));
            let confidence = codeql_confidence(precision);
            let category = category_from_text(&format!("{} {tags}", result.rule_id)).to_string();

            let location = result.locations.first();
            let file = location.map(|location| location.physical_location.artifact_location.uri.clone());
            let line = location
                .and_then(|location| location.physical_location.region.as_ref())
                .and_then(|region| region.start_line)
                .map(|line| line as i32);

            let title = rule
                .and_then(|rule| rule.short_description.as_ref())
                .map(|description| description.text.clone())
                .unwrap_or_else(|| result.rule_id.clone());

            findings.push(RawFinding {
                category,
                severity: severity.to_string(),
                title: format!("CodeQL: {title}"),
                detail: result.message.text.clone(),
                evidence: None,
                remediation:
                    "Review CodeQL's finding and its linked query documentation for how to remediate this pattern."
                        .to_string(),
                rule: format!("codeql:{}", result.rule_id),
                file,
                line,
                confidence,
                cvss_score: None,
                cvss_vector: None,
            });
        }
    }

    findings
}

/// Runs CodeQL (database creation then analysis) against a cloned repository's working tree.
/// Deliberately the most defensive of every external tool here: this box is small, shared with an
/// unrelated app, and CodeQL's database-build step is far heavier than Semgrep/Gitleaks/etc., so a
/// free-memory check gates the run before it starts, and `--threads=1`/`--ram` cap what CodeQL
/// itself tries to use even once running. The caller is expected to also enforce a *global*
/// single-run lock (see `Scanner::Codeql` in `repository_scan_service`), since this guards only
/// one run's own memory use, not two runs competing with each other.
pub async fn run_codeql(repo_path: &Path) -> laravel::Result<(&'static str, Vec<RawFinding>)> {
    if let Some(available) = available_memory_mb()
        && available < CODEQL_MIN_AVAILABLE_MB
    {
        return Err(laravel::Error::msg(format!(
            "Skipped: only {available}MB of memory is free, below the {CODEQL_MIN_AVAILABLE_MB}MB CodeQL needs to run safely on this server. Try again later."
        )));
    }

    let Some(language) = detect_codeql_language(repo_path) else {
        return Err(laravel::Error::msg(
            "No CodeQL-supported language detected (JavaScript/TypeScript, Python, or Ruby — compiled languages aren't supported yet on this server).",
        ));
    };

    let db_path = repo_path.join(".logwatch-codeql-db");
    let db_path_str = db_path.to_string_lossy().into_owned();

    let create_run = Command::new(codeql_bin())
        .args([
            "database",
            "create",
            &db_path_str,
            &format!("--language={language}"),
            "--source-root=.",
            "--threads=1",
            "--ram",
            CODEQL_RAM_MB,
            "--overwrite",
        ])
        .current_dir(repo_path)
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .output();

    let create_output = timeout(CODEQL_TOOL_TIMEOUT, create_run)
        .await
        .map_err(|_| laravel::Error::msg("CodeQL database creation timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run codeql: {error}")))?;

    if !create_output.status.success() {
        return Err(laravel::Error::msg(format!(
            "CodeQL database creation failed: {}",
            truncate_tail(&String::from_utf8_lossy(&create_output.stderr), 1000)
        )));
    }

    let sarif_path = repo_path.join(".logwatch-codeql-results.sarif");
    let sarif_path_str = sarif_path.to_string_lossy().into_owned();
    let suite = format!("{language}-security-and-quality.qls");

    let analyze_run = Command::new(codeql_bin())
        .args([
            "database",
            "analyze",
            &db_path_str,
            "--format=sarif-latest",
            &format!("--output={sarif_path_str}"),
            "--threads=1",
            "--ram",
            CODEQL_RAM_MB,
            "--sarif-add-snippets",
            &suite,
        ])
        .current_dir(repo_path)
        .stdout(Stdio::null())
        .stderr(Stdio::piped())
        .output();

    let analyze_output = timeout(CODEQL_TOOL_TIMEOUT, analyze_run)
        .await
        .map_err(|_| laravel::Error::msg("CodeQL analysis timed out."))?
        .map_err(|error| laravel::Error::msg(format!("Could not run codeql: {error}")))?;

    if !analyze_output.status.success() {
        return Err(laravel::Error::msg(format!(
            "CodeQL analysis failed: {}",
            truncate_tail(&String::from_utf8_lossy(&analyze_output.stderr), 1000)
        )));
    }

    let sarif_contents = tokio::fs::read(&sarif_path)
        .await
        .map_err(|error| laravel::Error::msg(format!("Could not read CodeQL's results: {error}")))?;

    Ok((language, parse_codeql_sarif(&sarif_contents)))
}
