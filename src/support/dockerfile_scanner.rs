use serde::Serialize;

use crate::support::github_app_client;

/// Static analysis of Dockerfiles — a scoped, honest stand-in for full container image scanning.
/// This app has no Docker daemon or registry access to pull and inspect real image layers (the
/// way a tool like Trivy does), so instead it reads the Dockerfile(s) in the repository and flags
/// well-known risky patterns: end-of-life base images, running as root, hardcoded secrets, and a
/// few other common mistakes.
/// Base image tags known to be end-of-life or long unsupported. Not exhaustive — a fixed list
/// can't track every ecosystem's EOL dates — but it catches the common, long-stale ones people
/// copy-paste forward.
const EOL_BASE_IMAGES: [&str; 24] = [
    "ubuntu:14.04",
    "ubuntu:16.04",
    "ubuntu:18.04",
    "debian:8",
    "debian:9",
    "debian:jessie",
    "debian:stretch",
    "centos:6",
    "centos:7",
    "centos:8",
    "node:8",
    "node:10",
    "node:12",
    "node:14",
    "python:2",
    "python:2.7",
    "php:5",
    "php:7.0",
    "php:7.1",
    "php:7.2",
    "php:7.3",
    "alpine:3.8",
    "alpine:3.9",
    "alpine:3.10",
];

#[derive(Serialize)]
pub struct Finding {
    pub severity: &'static str,
    pub title: &'static str,
    pub detail: String,
    pub evidence: String,
    pub remediation: &'static str,
    pub file: String,
    pub line: usize,
}

fn finding(
    severity: &'static str,
    title: &'static str,
    detail: impl Into<String>,
    evidence: impl Into<String>,
    remediation: &'static str,
    file: &str,
    line: usize,
) -> Finding {
    Finding {
        severity,
        title,
        detail: detail.into(),
        evidence: evidence.into(),
        remediation,
        file: file.to_string(),
        line,
    }
}

fn is_eol_image(image: &str) -> bool {
    EOL_BASE_IMAGES.iter().any(|eol| image.starts_with(eol))
}

fn severity_rank(severity: &str) -> u8 {
    match severity {
        "critical" => 0,
        "high" => 1,
        "medium" => 2,
        _ => 3,
    }
}

/// The checks applied to a single Dockerfile's lines.
pub fn analyze_dockerfile(path: &str, content: &str) -> Vec<Finding> {
    let mut findings = Vec::new();
    let lines: Vec<&str> = content.lines().collect();
    let mut saw_user = false;
    let mut last_from_image: Option<String> = None;

    for (index, line) in lines.iter().enumerate() {
        let line_number = index + 1;
        let trimmed = line.trim();
        let upper_start = trimmed.to_uppercase();

        if upper_start.starts_with("FROM ") || upper_start.starts_with("FROM\t") {
            let image = trimmed.split_whitespace().nth(1).unwrap_or("").to_string();
            last_from_image = Some(image.clone());
            saw_user = false;

            if image.ends_with(":latest") || !image.contains(':') {
                findings.push(finding(
                    "medium",
                    "Base image not pinned to a specific version",
                    "Using \"latest\" (or no tag at all) means the base image can silently change between builds.",
                    trimmed,
                    "Pin an exact version tag, e.g. \"node:20.11-slim\".",
                    path,
                    line_number,
                ));
            }

            if is_eol_image(&image) {
                findings.push(finding(
                    "critical",
                    "End-of-life base image",
                    format!("\"{image}\" no longer receives security updates from its maintainer."),
                    trimmed,
                    "Upgrade to a currently supported base image version.",
                    path,
                    line_number,
                ));
            }
        }

        if upper_start.starts_with("USER ") {
            let user = trimmed.split_whitespace().nth(1).unwrap_or("");
            if !user.eq_ignore_ascii_case("root") {
                saw_user = true;
            }
        }

        if upper_start.starts_with("ADD ")
            && (trimmed[4..].trim_start().starts_with("http://") || trimmed[4..].trim_start().starts_with("https://"))
        {
            findings.push(finding(
                "medium",
                "ADD used to fetch a remote URL",
                "ADD silently fetches and extracts remote content, which COPY does not do.",
                trimmed,
                "Use RUN curl/wget with certificate verification, or COPY a file already in the build context.",
                path,
                line_number,
            ));
        }

        let lower = trimmed.to_lowercase();
        if (lower.contains("curl") || lower.contains("wget"))
            && (lower.contains("| sh") || lower.contains("|sh") || lower.contains("| bash") || lower.contains("|bash"))
        {
            findings.push(finding(
                "high",
                "Piping a remote download into a shell",
                "Running a downloaded script directly gives it full trust with no chance to inspect it first.",
                trimmed,
                "Download to a file, verify its checksum/signature, then execute it.",
                path,
                line_number,
            ));
        }

        if (upper_start.starts_with("ENV ") || upper_start.starts_with("ARG ")) && has_inline_credential(trimmed) {
            let prefix: String = trimmed.chars().take(24).collect();
            findings.push(finding(
                "critical",
                "Hard-coded credential in image",
                "A password, secret or key is baked into the image and readable by anyone who can pull it.",
                format!("{prefix}…[redacted]"),
                "Pass it at runtime (a mounted secret or an orchestrator secret store), never at build time.",
                path,
                line_number,
            ));
        }
    }

    if last_from_image.is_some() && !saw_user {
        findings.push(finding(
            "high",
            "Container runs as root",
            "No USER instruction switches away from root, so a container breakout starts with root inside it.",
            format!("FROM {}", last_from_image.unwrap_or_default()),
            "Add a USER instruction for a non-root user before the final CMD/ENTRYPOINT.",
            path,
            lines.len(),
        ));
    }

    findings
}

fn has_inline_credential(line: &str) -> bool {
    let lower = line.to_lowercase();
    const KEYWORDS: [&str; 6] = ["password", "passwd", "secret", "api_key", "access_token", "auth_token"];

    let Some(keyword_pos) = KEYWORDS
        .iter()
        .find_map(|keyword| lower.find(keyword).map(|pos| pos + keyword.len()))
    else {
        return false;
    };

    let rest = line[keyword_pos..].trim_start();
    let Some(rest) = rest.strip_prefix('=') else {
        return false;
    };
    let value = rest.trim();

    value.chars().filter(|c| !c.is_whitespace()).count() >= 8
}

/// Every Dockerfile (or `Dockerfile.*` variant) in the repository's default branch.
async fn find_dockerfiles(installation_id: &str, full_name: &str) -> laravel::Result<Vec<String>> {
    let all_paths = github_app_client::repository_file_paths(installation_id, full_name).await?;

    Ok(all_paths
        .into_iter()
        .filter(|path| {
            let name = path.rsplit('/').next().unwrap_or(path);
            name == "Dockerfile" || name.starts_with("Dockerfile.")
        })
        .collect())
}

pub struct ScanResult {
    pub dockerfiles_scanned_count: usize,
    pub findings: Vec<Finding>,
    pub critical_count: i32,
    pub high_count: i32,
    pub medium_count: i32,
    pub low_count: i32,
}

/// Scans a GitHub-connected repository's Dockerfiles for common container-security mistakes.
pub async fn scan(installation_id: &str, full_name: &str) -> laravel::Result<ScanResult> {
    let paths = find_dockerfiles(installation_id, full_name).await?;

    let mut findings = Vec::new();

    for path in &paths {
        let Some(content) = github_app_client::file_contents(installation_id, full_name, path).await? else {
            continue;
        };

        findings.extend(analyze_dockerfile(path, &content));
    }

    findings.sort_by_key(|finding| severity_rank(finding.severity));

    let mut critical_count = 0;
    let mut high_count = 0;
    let mut medium_count = 0;
    let mut low_count = 0;

    for finding in &findings {
        match finding.severity {
            "critical" => critical_count += 1,
            "high" => high_count += 1,
            "medium" => medium_count += 1,
            _ => low_count += 1,
        }
    }

    Ok(ScanResult {
        dockerfiles_scanned_count: paths.len(),
        findings,
        critical_count,
        high_count,
        medium_count,
        low_count,
    })
}
