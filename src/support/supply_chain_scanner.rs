use std::collections::HashMap;

use laravel::http::client;
use serde::{Deserialize, Serialize};
use serde_json::Value;

use crate::support::github_app_client;

/// Builds a dependency inventory from a repository's lockfiles and checks each pinned package
/// against OSV.dev (the open vulnerability database that backs GitHub advisories, PyPA, RustSec
/// and more). Lockfiles are searched for anywhere in the repository, not just the root, so a
/// monorepo's per-package lockfiles are picked up too.
///
/// Covers PHP (Composer), JavaScript/Node (npm and classic Yarn v1 lockfiles), Python (pip),
/// Ruby (Bundler), Go (go modules), and Rust (Cargo.lock).
///
/// License-risk scanning (a sibling concern in the original app) is deliberately not ported yet
/// — `license_risk_count` and `licenses` are always empty for now.
const OSV_BATCH_URL: &str = "https://api.osv.dev/v1/querybatch";
const OSV_VULN_URL: &str = "https://api.osv.dev/v1/vulns/";

/// Most vulnerability records to fetch details for, to bound scan time.
const MAX_DETAIL_LOOKUPS: usize = 150;

/// Most lockfiles actually read per scan, so one huge monorepo can't turn a scan into hundreds
/// of file-read API calls.
const MAX_MANIFESTS: usize = 25;

pub(crate) const LOCKFILE_NAMES: [&str; 7] = [
    "composer.lock",
    "package-lock.json",
    "yarn.lock",
    "requirements.txt",
    "Gemfile.lock",
    "go.sum",
    "Cargo.lock",
];

#[derive(Clone, Serialize)]
pub struct Package {
    pub ecosystem: String,
    pub name: String,
    pub version: String,
}

#[derive(Serialize)]
pub struct Vulnerability {
    pub id: String,
    pub aliases: Vec<String>,
    pub package: String,
    pub version: String,
    pub ecosystem: String,
    pub severity: String,
    pub summary: String,
    pub fixed_in: Option<String>,
    /// The real CVSS vector OSV.dev reports for this advisory, if any — never computed or
    /// invented here, just passed through.
    pub cvss_vector: Option<String>,
}

pub struct ScanResult {
    pub packages: Vec<Package>,
    pub manifests: Vec<String>,
    pub vulnerabilities: Vec<Vulnerability>,
}

fn severity_rank(severity: &str) -> u8 {
    match severity {
        "critical" => 0,
        "high" => 1,
        "medium" => 2,
        _ => 3,
    }
}

/// Scans a GitHub-connected repository's lockfiles for vulnerable dependencies.
pub async fn scan(installation_id: &str, full_name: &str) -> laravel::Result<ScanResult> {
    let (packages, manifests) = collect_packages(installation_id, full_name).await?;

    let mut vulnerabilities = if packages.is_empty() {
        Vec::new()
    } else {
        find_vulnerabilities(&packages).await?
    };

    vulnerabilities.sort_by_key(|vuln| severity_rank(&vuln.severity));

    Ok(ScanResult {
        packages,
        manifests,
        vulnerabilities,
    })
}

async fn collect_packages(installation_id: &str, full_name: &str) -> laravel::Result<(Vec<Package>, Vec<String>)> {
    let lockfile_paths = github_app_client::find_files(installation_id, full_name, &LOCKFILE_NAMES).await?;

    let mut packages: HashMap<String, Package> = HashMap::new();
    let mut manifests = Vec::new();

    for path in lockfile_paths.into_iter().take(MAX_MANIFESTS) {
        let Some(content) = github_app_client::file_contents(installation_id, full_name, &path).await? else {
            continue;
        };

        let file_name = path.rsplit('/').next().unwrap_or(&path);

        let found = match file_name {
            "composer.lock" => parse_composer_lock(&content),
            "package-lock.json" => parse_package_lock(&content),
            "yarn.lock" => parse_yarn_lock(&content),
            "requirements.txt" => parse_requirements(&content),
            "Gemfile.lock" => parse_gemfile_lock(&content),
            "go.sum" => parse_go_sum(&content),
            "Cargo.lock" => parse_cargo_lock(&content),
            _ => Vec::new(),
        };

        if found.is_empty() {
            continue;
        }

        manifests.push(path);

        for package in found {
            let key = format!("{}|{}|{}", package.ecosystem, package.name, package.version);
            packages.insert(key, package);
        }
    }

    Ok((packages.into_values().collect(), manifests))
}

fn parse_composer_lock(content: &str) -> Vec<Package> {
    let Ok(lock) = serde_json::from_str::<Value>(content) else {
        return Vec::new();
    };
    let mut found = Vec::new();

    for key in ["packages", "packages-dev"] {
        let Some(list) = lock.get(key).and_then(Value::as_array) else {
            continue;
        };

        for package in list {
            let name = package.get("name").and_then(Value::as_str).unwrap_or("");
            let version = package
                .get("version")
                .and_then(Value::as_str)
                .unwrap_or("")
                .trim_start_matches('v');

            if name.is_empty() || version.is_empty() || version.starts_with("dev-") {
                continue;
            }

            found.push(Package {
                ecosystem: "Packagist".to_string(),
                name: name.to_string(),
                version: version.to_string(),
            });
        }
    }

    found
}

fn parse_package_lock(content: &str) -> Vec<Package> {
    let Ok(lock) = serde_json::from_str::<Value>(content) else {
        return Vec::new();
    };
    let mut found = Vec::new();

    if let Some(packages) = lock.get("packages").and_then(Value::as_object) {
        for (path, meta) in packages {
            if path.is_empty() {
                continue;
            }

            let Some(version) = meta.get("version").and_then(Value::as_str).filter(|v| !v.is_empty()) else {
                continue;
            };

            let name = meta
                .get("name")
                .and_then(Value::as_str)
                .map(str::to_string)
                .unwrap_or_else(|| path.rsplit("node_modules/").next().unwrap_or(path).to_string());

            found.push(Package {
                ecosystem: "npm".to_string(),
                name,
                version: version.to_string(),
            });
        }
    } else {
        // Lockfile v1 nests everything under "dependencies", recursively.
        fn walk(dependencies: &Value, found: &mut Vec<Package>) {
            let Some(map) = dependencies.as_object() else { return };

            for (name, meta) in map {
                if let Some(version) = meta.get("version").and_then(Value::as_str).filter(|v| !v.is_empty()) {
                    found.push(Package {
                        ecosystem: "npm".to_string(),
                        name: name.clone(),
                        version: version.to_string(),
                    });
                }

                if let Some(nested) = meta.get("dependencies") {
                    walk(nested, found);
                }
            }
        }

        if let Some(dependencies) = lock.get("dependencies") {
            walk(dependencies, &mut found);
        }
    }

    found
}

/// Only exactly pinned requirements (`name==version`) can be checked.
fn parse_requirements(content: &str) -> Vec<Package> {
    let mut found = Vec::new();

    for line in content.lines() {
        let line = line.split(';').next().unwrap_or("");
        let line = line.split('#').next().unwrap_or("").trim();

        let Some((name_part, version)) = line.split_once("==") else {
            continue;
        };
        let name = name_part.split('[').next().unwrap_or(name_part).trim();

        let valid_name = !name.is_empty()
            && name
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || c == '.' || c == '_' || c == '-');
        let valid_version = !version.is_empty()
            && version
                .chars()
                .all(|c| c.is_ascii_alphanumeric() || "._+!-".contains(c));

        if valid_name && valid_version {
            found.push(Package {
                ecosystem: "PyPI".to_string(),
                name: name.to_string(),
                version: version.to_string(),
            });
        }
    }

    found
}

/// Classic (v1) Yarn lockfile format: blocks of one or more comma-separated `name@range`
/// specifiers on an unindented line, followed by an indented `version "x.y.z"`. Yarn Berry
/// (v2+) lockfiles use a different, YAML-like shape and are not parsed by this.
fn parse_yarn_lock(content: &str) -> Vec<Package> {
    let mut found = Vec::new();
    let mut blocks: Vec<Vec<&str>> = Vec::new();

    for line in content.lines() {
        if !line.starts_with(char::is_whitespace) && !line.is_empty() {
            blocks.push(vec![line]);
        } else if let Some(block) = blocks.last_mut() {
            block.push(line);
        }
    }

    for block in blocks {
        let Some(header) = block.first() else { continue };
        let header = header.trim_start_matches('"');

        let Some(at) = header.find('@').filter(|&i| i > 0) else {
            continue;
        };
        let name = &header[..at];

        let Some(version_line) = block.iter().find(|line| line.trim_start().starts_with("version ")) else {
            continue;
        };
        let Some(version) = version_line.trim_start().strip_prefix("version ").map(str::trim) else {
            continue;
        };
        let version = version.trim_matches('"');

        found.push(Package {
            ecosystem: "npm".to_string(),
            name: name.to_string(),
            version: version.to_string(),
        });
    }

    found
}

/// Only the top-level `specs:` entries (exactly 4-space indented, with an exact resolved
/// version) are read — an indented dependency *constraint* is not a pinned version and is
/// skipped, since its own top-level entry elsewhere carries the real one.
fn parse_gemfile_lock(content: &str) -> Vec<Package> {
    let mut found = Vec::new();

    for line in content.lines() {
        let Some(rest) = line.strip_prefix("    ") else {
            continue;
        };

        if rest.starts_with(' ') {
            continue;
        }

        let Some((name, remainder)) = rest.split_once(" (") else {
            continue;
        };
        let Some(version) = remainder.strip_suffix(')') else {
            continue;
        };

        if version.chars().next().is_some_and(|c| c.is_ascii_digit()) {
            found.push(Package {
                ecosystem: "RubyGems".to_string(),
                name: name.to_string(),
                version: version.to_string(),
            });
        }
    }

    found
}

/// Every module is listed twice (once for its content hash, once for its go.mod hash); both
/// lines carry the same version, and duplicates collapse naturally once packages are keyed by
/// ecosystem|name|version.
fn parse_go_sum(content: &str) -> Vec<Package> {
    let mut found = Vec::new();

    for line in content.lines() {
        let mut parts = line.split_whitespace();
        let Some(name) = parts.next() else { continue };
        let Some(version) = parts.next() else { continue };

        let version = version.split('/').next().unwrap_or(version);

        if version.starts_with('v') && version.chars().nth(1).is_some_and(|c| c.is_ascii_digit()) {
            found.push(Package {
                ecosystem: "Go".to_string(),
                name: name.to_string(),
                version: version.to_string(),
            });
        }
    }

    found
}

fn parse_cargo_lock(content: &str) -> Vec<Package> {
    let mut found = Vec::new();

    for block in content.split("[[package]]") {
        let name = block.lines().find_map(|line| {
            line.trim()
                .strip_prefix("name = \"")
                .and_then(|rest| rest.strip_suffix('"'))
        });
        let version = block.lines().find_map(|line| {
            line.trim()
                .strip_prefix("version = \"")
                .and_then(|rest| rest.strip_suffix('"'))
        });

        if let (Some(name), Some(version)) = (name, version) {
            found.push(Package {
                ecosystem: "crates.io".to_string(),
                name: name.to_string(),
                version: version.to_string(),
            });
        }
    }

    found
}

#[derive(Serialize)]
struct OsvQuery<'a> {
    package: OsvPackage<'a>,
    version: &'a str,
}

#[derive(Serialize)]
struct OsvPackage<'a> {
    name: &'a str,
    ecosystem: &'a str,
}

#[derive(Deserialize)]
struct OsvBatchResponse {
    #[serde(default)]
    results: Vec<OsvBatchResult>,
}

#[derive(Deserialize)]
struct OsvBatchResult {
    #[serde(default)]
    vulns: Vec<OsvVulnId>,
}

#[derive(Deserialize)]
struct OsvVulnId {
    id: String,
}

/// `pub(crate)`, along with `severity_of` and `fixed_version` below, so `scanner_tools`'s
/// OSV-Scanner adapter can reuse the exact same severity/fixed-version logic against the
/// osv-scanner CLI's embedded vulnerability objects — the same OSV schema either way.
#[derive(Deserialize)]
pub(crate) struct OsvVulnDetail {
    pub(crate) id: Option<String>,
    #[serde(default)]
    pub(crate) aliases: Vec<String>,
    pub(crate) summary: Option<String>,
    #[serde(default)]
    pub(crate) affected: Vec<OsvAffected>,
    pub(crate) database_specific: Option<OsvDatabaseSpecific>,
    /// OSV's own top-level CVSS entries — a real vector string, never computed here.
    #[serde(default)]
    pub(crate) severity: Vec<OsvSeverityEntry>,
}

#[derive(Deserialize)]
pub(crate) struct OsvSeverityEntry {
    #[serde(rename = "type")]
    kind: String,
    score: String,
}

#[derive(Deserialize)]
pub(crate) struct OsvDatabaseSpecific {
    severity: Option<String>,
}

/// The real CVSS vector OSV.dev reports (preferring the newer CVSS_V4 over CVSS_V3 when both are
/// present), or `None` when the advisory has no CVSS entry at all.
pub(crate) fn cvss_vector_of(detail: &OsvVulnDetail) -> Option<String> {
    detail
        .severity
        .iter()
        .find(|entry| entry.kind == "CVSS_V4")
        .or_else(|| detail.severity.iter().find(|entry| entry.kind == "CVSS_V3"))
        .or_else(|| detail.severity.first())
        .map(|entry| entry.score.clone())
}

#[derive(Deserialize)]
pub(crate) struct OsvAffected {
    package: Option<OsvAffectedPackage>,
    #[serde(default)]
    ranges: Vec<OsvRange>,
}

#[derive(Deserialize)]
struct OsvAffectedPackage {
    name: Option<String>,
}

#[derive(Deserialize)]
struct OsvRange {
    #[serde(default)]
    events: Vec<OsvEvent>,
}

#[derive(Deserialize)]
struct OsvEvent {
    fixed: Option<String>,
}

/// OSV.dev's `querybatch` endpoint rejects a request with too many queries at once; a real
/// repository's lockfile (this app's own `package-lock.json`, say) easily has more packages than
/// that in one go, so the request is chunked well under the documented limit.
const OSV_BATCH_CHUNK_SIZE: usize = 500;

async fn find_vulnerabilities(packages: &[Package]) -> laravel::Result<Vec<Vulnerability>> {
    let mut hits: Vec<(&Package, String)> = Vec::new();

    for chunk in packages.chunks(OSV_BATCH_CHUNK_SIZE) {
        let queries: Vec<OsvQuery> = chunk
            .iter()
            .map(|package| OsvQuery {
                package: OsvPackage {
                    name: &package.name,
                    ecosystem: &package.ecosystem,
                },
                version: &package.version,
            })
            .collect();

        let response = client::post(OSV_BATCH_URL)
            .json(serde_json::json!({ "queries": queries }))
            .await?;

        if !response.successful() {
            let status = response.status().as_u16();
            let snippet: String = response.text().chars().take(300).collect();
            return Err(laravel::Error::msg(format!(
                "The vulnerability database (OSV.dev) returned {status}: {snippet}"
            )));
        }

        let body: OsvBatchResponse = response.json()?;

        for (package, result) in chunk.iter().zip(body.results) {
            for vuln in result.vulns {
                hits.push((package, vuln.id));
            }
        }
    }

    let mut unique_ids: Vec<String> = Vec::new();
    for (_, id) in &hits {
        if !unique_ids.contains(id) {
            unique_ids.push(id.clone());
        }
    }
    unique_ids.truncate(MAX_DETAIL_LOOKUPS);

    let detail_ids: Vec<&str> = unique_ids.iter().map(String::as_str).collect();
    let details = fetch_details(&detail_ids).await;

    Ok(hits
        .into_iter()
        .filter(|(_, id)| unique_ids.contains(id))
        .map(|(package, id)| {
            let detail = details.get(&id);

            Vulnerability {
                aliases: detail.map(|d| d.aliases.clone()).unwrap_or_default(),
                package: package.name.clone(),
                version: package.version.clone(),
                ecosystem: package.ecosystem.clone(),
                severity: detail.map(severity_of).unwrap_or_else(|| "medium".to_string()),
                summary: detail.and_then(|d| d.summary.clone()).unwrap_or_else(|| id.clone()),
                fixed_in: detail.and_then(|d| fixed_version(d, &package.name)),
                cvss_vector: detail.and_then(cvss_vector_of),
                id,
            }
        })
        .collect())
}

async fn fetch_details(ids: &[&str]) -> HashMap<String, OsvVulnDetail> {
    let mut details = HashMap::new();

    for id in ids {
        let Ok(response) = client::get(format!("{OSV_VULN_URL}{id}")).await else {
            continue;
        };

        if response.successful()
            && let Ok(detail) = response.json::<OsvVulnDetail>()
        {
            details.insert((*id).to_string(), detail);
        }
    }

    details
}

pub(crate) fn severity_of(detail: &OsvVulnDetail) -> String {
    match detail
        .database_specific
        .as_ref()
        .and_then(|d| d.severity.as_deref())
        .map(str::to_uppercase)
        .as_deref()
    {
        Some("CRITICAL") => "critical",
        Some("HIGH") => "high",
        Some("LOW") => "low",
        _ => "medium",
    }
    .to_string()
}

pub(crate) fn fixed_version(detail: &OsvVulnDetail, package: &str) -> Option<String> {
    for affected in &detail.affected {
        let matches = affected
            .package
            .as_ref()
            .and_then(|p| p.name.as_deref())
            .is_some_and(|name| name.eq_ignore_ascii_case(package));

        if !matches {
            continue;
        }

        for range in &affected.ranges {
            for event in &range.events {
                if let Some(fixed) = &event.fixed {
                    return Some(fixed.clone());
                }
            }
        }
    }

    None
}
