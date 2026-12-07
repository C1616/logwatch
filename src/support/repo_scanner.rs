use serde::Serialize;

use crate::support::github_app_client;

/// Runs the same static security checks the PR review bot applies to new lines, across every
/// scannable file in a whole repository — so an issue already sitting in the codebase is found
/// even if nobody touches that line again in a pull request.
///
/// GitLab support (a sibling concern in the original app) is deliberately not ported yet, same
/// as `supply_chain_scanner` — only `github`-provider repositories can be scanned so far.
/// Most files actually read per scan, so one huge repo can't turn a scan into hundreds of API calls.
const MAX_FILES: usize = 300;

/// Most findings stored on a scan.
const MAX_STORED: usize = 300;

/// Directories skipped outright: dependencies, build output and VCS metadata, never first-party code.
const SKIP_PREFIXES: [&str; 12] = [
    "vendor/",
    "node_modules/",
    ".git/",
    "dist/",
    "build/",
    "storage/",
    "vendor\\",
    "node_modules\\",
    ".git\\",
    "dist\\",
    "build\\",
    "storage\\",
];

/// Source file extensions worth reading; everything else (images, binaries, locks) is skipped.
const SCANNABLE_EXTENSIONS: [&str; 16] = [
    "php", "js", "jsx", "ts", "tsx", "py", "rb", "java", "go", "rs", "cs", "env", "yml", "yaml", "json", "sh",
];

#[derive(Serialize)]
pub struct StoredFinding {
    pub category: &'static str,
    pub severity: &'static str,
    pub title: &'static str,
    pub detail: &'static str,
    pub evidence: String,
    pub remediation: &'static str,
    pub rule: &'static str,
    pub file: Option<String>,
    pub line: usize,
    /// `true` for a line the diff actually adds; `false` for an unchanged line the diff merely
    /// shows as context around a change. Context findings describe existing code near the edit
    /// rather than something the change introduced, so callers treat them as informational only
    /// (never a reason to fail a check or block a merge).
    pub introduced: bool,
    /// How reliable this specific pattern match is, independent of severity — a distinctive
    /// signature (a private key header, a known token prefix) is high confidence; a heuristic
    /// like "a line assigns something that looks like a secret" is medium, since it can catch
    /// non-secrets shaped the same way.
    pub confidence: &'static str,
}

struct Rule {
    id: &'static str,
    severity: &'static str,
    title: &'static str,
    detail: &'static str,
    remediation: &'static str,
    /// One of the security domains the Code Scans page groups and filters by: secrets,
    /// injection, authentication, authorization, xss, ssrf, cryptography, file_security,
    /// deserialization, or misconfiguration.
    category: &'static str,
    confidence: &'static str,
    matches: fn(&str) -> bool,
}

/// Static security checks over a line of source. These are pattern checks, not a full static
/// analyzer: they catch the common, high-signal mistakes (leaked secrets, raw SQL with
/// variables, shell execution, disabled TLS verification, unescaped output) and say exactly
/// where.
///
/// Rules are written to recognize the same mistake across several languages (PHP, Python,
/// JavaScript/TypeScript, Ruby, Java, Go), not just PHP/Laravel — each language's idiom is its
/// own alternative inside the rule's check, so a Python or Node repository gets the same
/// coverage as a PHP one.
const RULES: &[Rule] = &[
    Rule {
        id: "secret-private-key",
        severity: "critical",
        title: "Private key committed",
        detail: "A private key was added to the repository. Anyone with read access can use it.",
        remediation: "Remove it from the commit history, rotate the key, and load it from a secret store or environment variable.",
        category: "secrets",
        confidence: "high",
        matches: |line| {
            line.contains("-----BEGIN RSA PRIVATE KEY-----")
                || line.contains("-----BEGIN EC PRIVATE KEY-----")
                || line.contains("-----BEGIN OPENSSH PRIVATE KEY-----")
                || line.contains("-----BEGIN DSA PRIVATE KEY-----")
                || line.contains("-----BEGIN PGP PRIVATE KEY-----")
                || line.contains("-----BEGIN PRIVATE KEY-----")
        },
    },
    Rule {
        id: "secret-aws-key",
        severity: "critical",
        title: "AWS access key committed",
        detail: "A string shaped like an AWS access key ID was added.",
        remediation: "Revoke the key in AWS, remove it from history, and use IAM roles or environment variables.",
        category: "secrets",
        confidence: "high",
        matches: |line| find_akia_key(line).is_some(),
    },
    Rule {
        id: "secret-token",
        severity: "critical",
        title: "API token committed",
        detail: "A string shaped like a GitHub, Slack, Stripe or Google API token was added.",
        remediation: "Revoke the token with its provider, remove it from history, and load it from configuration.",
        category: "secrets",
        confidence: "high",
        matches: |line| find_api_token(line),
    },
    Rule {
        id: "secret-assignment",
        severity: "high",
        title: "Hard-coded credential",
        detail: "A password, secret or key appears to be assigned a literal value.",
        remediation: "Read it from an environment variable or secret manager instead of source code.",
        category: "secrets",
        confidence: "medium",
        matches: find_secret_assignment,
    },
    Rule {
        id: "sql-raw-variable",
        severity: "high",
        title: "SQL query built with string concatenation or interpolation",
        detail: "A variable is placed directly inside the SQL text (PHP string concatenation, a Python f-string/%-format, a JS template literal, Ruby interpolation, or Java string concatenation), which allows SQL injection if it holds user input.",
        remediation: "Use bound parameters — `?` placeholders or named bindings — instead of building the query text with the variable.",
        category: "injection",
        confidence: "medium",
        matches: find_sql_raw_variable,
    },
    Rule {
        id: "command-exec",
        severity: "high",
        title: "Shell command execution",
        detail: "Code executes a shell command — PHP `shell_exec`/`exec`, Python `os.system`/`subprocess(shell=True)`, Node `child_process.exec`, Ruby `system` with interpolation, Java `Runtime.exec`/`ProcessBuilder`, or Go `exec.Command` — possibly with a variable in it.",
        remediation: "Avoid the shell where possible (use an argument-array form that does not invoke it). If unavoidable, escape arguments and never pass user input straight through.",
        category: "injection",
        confidence: "medium",
        matches: find_command_exec,
    },
    Rule {
        id: "code-eval",
        severity: "high",
        title: "Dynamic code evaluation",
        detail: "`eval` or `new Function` runs a string as code, in any language that has them (PHP, Python, JavaScript, Ruby).",
        remediation: "Replace it with a fixed function, a lookup table or a safe parser.",
        category: "injection",
        confidence: "medium",
        matches: |line| {
            contains_call(line, "eval")
                || line.contains("new Function(")
                || line.contains("new Function (")
                || line.contains("new Function  (")
        },
    },
    Rule {
        id: "unserialize-variable",
        severity: "high",
        title: "Unsafe deserialization",
        detail: "Deserializing untrusted data can execute attacker-controlled object code — PHP `unserialize`, Python `pickle.load(s)`/`yaml.load`, Ruby `Marshal.load`, and Java `readObject` all carry this risk.",
        remediation: "Use a plain data format such as JSON instead. If the language provides a safe/restricted loader (PHP's `allowed_classes`, PyYAML's `safe_load`), use that.",
        category: "deserialization",
        confidence: "medium",
        matches: find_unsafe_deserialization,
    },
    Rule {
        id: "tls-verify-off",
        severity: "high",
        title: "TLS verification disabled",
        detail: "Certificate verification is turned off, which allows man-in-the-middle attacks.",
        remediation: "Leave verification on. If a private CA is needed, configure the CA bundle instead.",
        category: "cryptography",
        confidence: "high",
        matches: find_tls_verify_off,
    },
    Rule {
        id: "xss-unescaped-output",
        severity: "medium",
        title: "Unescaped output",
        detail: "Content is rendered as raw HTML — React/Vue, Blade's `{!! !!}`, Django's `mark_safe`, Jinja2's `|safe`, or Rails' `.html_safe` — which allows cross-site scripting if it contains user input.",
        remediation: "Render as text, or sanitize with a vetted library such as DOMPurify before output.",
        category: "xss",
        confidence: "medium",
        matches: find_unescaped_output,
    },
    Rule {
        id: "cors-wildcard",
        severity: "medium",
        title: "CORS allows any origin",
        detail: "Any website can call this endpoint from a browser.",
        remediation: "List the specific origins you trust.",
        category: "misconfiguration",
        confidence: "high",
        matches: find_cors_wildcard,
    },
    Rule {
        id: "mass-assignment-open",
        severity: "medium",
        title: "Model accepts every attribute",
        detail: "An empty Laravel `$guarded` array, or Rails' `params.permit!`, lets a request set any attribute, including privileged ones.",
        remediation: "Declare an explicit allow-list of attributes (Laravel's `$fillable`, or Rails' `permit(:name, ...)`).",
        category: "authorization",
        confidence: "high",
        matches: |line| {
            let normalized = line.replace(' ', "");
            normalized.contains("$guarded=[]")
                || line.contains("permit!")
                || line.contains("permit! (")
                || line.contains("permit! ()")
        },
    },
    Rule {
        id: "debug-enabled",
        severity: "low",
        title: "Debug mode enabled",
        detail: "Debug output can leak stack traces, environment values and queries.",
        remediation: "Keep debug off outside local development.",
        category: "misconfiguration",
        confidence: "medium",
        matches: find_debug_enabled,
    },
];

fn contains_call(line: &str, name: &str) -> bool {
    let bytes = line.as_bytes();
    let mut search_from = 0;

    while let Some(offset) = line[search_from..].find(name) {
        let start = search_from + offset;
        let before_ok = start == 0 || !bytes[start - 1].is_ascii_alphanumeric() && bytes[start - 1] != b'_';
        let after = &line[start + name.len()..];
        let after_trimmed = after.trim_start();

        if before_ok && after_trimmed.starts_with('(') {
            return true;
        }

        search_from = start + name.len();
    }

    false
}

fn find_akia_key(line: &str) -> Option<()> {
    let bytes = line.as_bytes();
    let mut index = 0;

    while let Some(offset) = line[index..].find("AKIA") {
        let start = index + offset;
        let end = start + 4 + 16;

        if end <= bytes.len() {
            let candidate = &line[start + 4..end];

            if candidate.len() == 16
                && candidate.bytes().all(|b| b.is_ascii_uppercase() || b.is_ascii_digit())
                && (start == 0 || !bytes[start - 1].is_ascii_alphanumeric())
                && (end == bytes.len() || !bytes[end].is_ascii_alphanumeric())
            {
                return Some(());
            }
        }

        index = start + 4;
    }

    None
}

fn find_api_token(line: &str) -> bool {
    const GH_PREFIXES: [&str; 5] = ["ghp_", "gho_", "ghu_", "ghs_", "ghr_"];

    for prefix in GH_PREFIXES {
        if let Some(pos) = line.find(prefix) {
            let rest = &line[pos + prefix.len()..];
            let run: String = rest.chars().take_while(|c| c.is_ascii_alphanumeric()).collect();

            if run.len() >= 36 {
                return true;
            }
        }
    }

    for prefix in ["xoxb-", "xoxp-", "xoxa-", "xoxr-", "xoxs-"] {
        if let Some(pos) = line.find(prefix) {
            let rest = &line[pos + prefix.len()..];
            let run: String = rest
                .chars()
                .take_while(|c| c.is_ascii_alphanumeric() || *c == '-')
                .collect();

            if run.len() >= 10 {
                return true;
            }
        }
    }

    if let Some(pos) = line.find("sk_live_") {
        let rest = &line[pos + "sk_live_".len()..];
        let run: String = rest.chars().take_while(|c| c.is_ascii_alphanumeric()).collect();

        if run.len() >= 16 {
            return true;
        }
    }

    if let Some(pos) = line.find("AIza") {
        let rest = &line[pos + "AIza".len()..];
        let run: String = rest
            .chars()
            .take_while(|c| c.is_ascii_alphanumeric() || *c == '_' || *c == '-')
            .collect();

        if run.len() == 35 {
            return true;
        }
    }

    false
}

fn find_secret_assignment(line: &str) -> bool {
    let lower = line.to_lowercase();
    const KEYWORDS: [&str; 6] = ["password", "passwd", "secret", "api_key", "access_token", "auth_token"];

    let keyword_end = KEYWORDS.iter().find_map(|keyword| {
        lower.find(keyword).map(|pos| {
            let mut end = pos + keyword.len();
            // Allow a variant like "api-key" or "apikey" to match too, loosely.
            if lower[end..].starts_with('-') {
                end += 1;
            }
            end
        })
    });

    let Some(mut end) = keyword_end else { return false };

    // Skip an optional closing quote right after the keyword.
    if line.as_bytes().get(end) == Some(&b'"') || line.as_bytes().get(end) == Some(&b'\'') {
        end += 1;
    }

    let rest = line[end..].trim_start();
    let Some(rest) = rest
        .strip_prefix("=>")
        .or_else(|| rest.strip_prefix('='))
        .or_else(|| rest.strip_prefix(':'))
    else {
        return false;
    };

    let rest = rest.trim_start();
    let quote = rest.chars().next();

    let Some(quote) = quote.filter(|c| *c == '"' || *c == '\'') else {
        return false;
    };

    let value: String = rest[1..]
        .chars()
        .take_while(|c| *c != quote && *c != '$' && !c.is_whitespace())
        .collect();
    let closed = rest[1..].chars().nth(value.chars().count()) == Some(quote);

    closed && value.chars().count() >= 8
}

fn find_sql_raw_variable(line: &str) -> bool {
    const CALLS: [&str; 9] = [
        "DB::raw(",
        "DB::select(",
        "DB::statement(",
        "DB::unprepared(",
        "->whereRaw(",
        "->selectRaw(",
        "->orderByRaw(",
        "->havingRaw(",
        "->groupByRaw(",
    ];

    for call in CALLS {
        if let Some(pos) = line.find(call) {
            let rest = line[pos + call.len()..].trim_start();

            if (rest.starts_with('"') && rest.contains('$'))
                || rest.starts_with("\".") && rest.contains('$')
                || rest.starts_with('\'') && rest[1..].contains("'.$")
            {
                return true;
            }
        }
    }

    if (line.contains("mysqli_query") && line.contains('(')) || (line.contains("->query(") && line.contains('$')) {
        return true;
    }

    if line.contains(".execute(f\"") || line.contains(".execute(f'") {
        return true;
    }

    if let Some(pos) = line.find(".execute(") {
        let rest = &line[pos + ".execute(".len()..];
        if (rest.contains("\" %") || rest.contains("\" +") || rest.contains("' %") || rest.contains("' +"))
            && (rest.starts_with('"') || rest.starts_with('\''))
        {
            return true;
        }
        if rest.contains("#{") {
            return true;
        }
    }

    if let Some(pos) = line.find('`') {
        let rest = &line[pos..];
        if (line[..pos].ends_with(".query(") || line[..pos].ends_with(".execute(")) && rest.contains("${") {
            return true;
        }
    }

    for call in ["executeQuery(", "executeUpdate(", "execute(", "execute(\""] {
        if let Some(pos) = line.find(call) {
            let rest = &line[pos + call.len()..];
            if rest.trim_start().starts_with('"') && rest.contains("\" +") {
                return true;
            }
        }
    }

    false
}

fn find_command_exec(line: &str) -> bool {
    for name in ["shell_exec", "passthru", "proc_open", "popen", "pcntl_exec"] {
        if contains_call(line, name) {
            return true;
        }
    }

    for name in ["exec", "system"] {
        if contains_call(line, name) && line.contains('$') {
            return true;
        }
    }

    if contains_call(line, "os.system") {
        return true;
    }

    for name in [
        "subprocess.call",
        "subprocess.run",
        "subprocess.Popen",
        "subprocess.check_output",
        "subprocess.check_call",
    ] {
        if line.contains(name) && line.contains("shell") && line.contains("True") {
            return true;
        }
    }

    if contains_call(line, "child_process.exec") || contains_call(line, "child_process.execSync") {
        return true;
    }

    if let Some(pos) = line.find("system(") {
        let rest = &line[pos + "system(".len()..];
        if (rest.starts_with('"') || rest.starts_with('\'')) && rest.contains("#{") {
            return true;
        }
    }

    line.contains("Runtime.getRuntime().exec(")
        || contains_call(line, "ProcessBuilder")
        || contains_call(line, "exec.Command")
}

fn find_unsafe_deserialization(line: &str) -> bool {
    if let Some(pos) = line.find("unserialize(") {
        let rest = line[pos + "unserialize(".len()..].trim_start();
        if rest.starts_with('$') {
            return true;
        }
    }

    contains_call(line, "pickle.load")
        || contains_call(line, "pickle.loads")
        || contains_call(line, "yaml.load")
        || contains_call(line, "Marshal.load")
        || line.contains("readObject()")
}

fn find_tls_verify_off(line: &str) -> bool {
    for keyword in ["CURLOPT_SSL_VERIFYPEER", "CURLOPT_SSL_VERIFYHOST"] {
        if let Some(pos) = line.find(keyword) {
            let rest = &line[pos + keyword.len()..];
            let after_comma = rest.trim_start().strip_prefix(',').map(str::trim_start);
            if let Some(value) = after_comma
                && (value.starts_with("false") || value.starts_with('0'))
            {
                return true;
            }
        }
    }

    if (line.contains("'verify'") || line.contains("\"verify\"")) && line.contains("=>") && line.contains("false") {
        return true;
    }

    if line.contains("rejectUnauthorized") && line.contains(':') && line.contains("false") {
        return true;
    }

    if line.contains("verify") && line.contains('=') && line.contains("False") && !line.contains("==") {
        return true;
    }

    line.contains("withoutVerifying(")
        || (line.contains("check_hostname") && line.contains('=') && line.contains("False"))
        || line.contains("_create_unverified_context(")
}

fn find_unescaped_output(line: &str) -> bool {
    line.contains("dangerouslySetInnerHTML")
        || line.contains(".innerHTML =")
        || line.contains("{!! $")
        || line.contains("v-html=")
        || line.contains("v-html =")
        || contains_call(line, "mark_safe")
        || line.contains(".html_safe")
        || (line.contains("| safe }}") || line.contains("|safe}}"))
}

fn find_cors_wildcard(line: &str) -> bool {
    let lower = line.to_lowercase();

    if let Some(pos) = lower.find("access-control-allow-origin") {
        let rest = &line[pos + "access-control-allow-origin".len()..];
        if rest.contains('*') {
            return true;
        }
    }

    if lower.contains("allowed_origins") {
        let after = &line[lower.find("allowed_origins").unwrap()..];
        if after.contains("=>") && after.contains('*') {
            return true;
        }
    }

    false
}

fn find_debug_enabled(line: &str) -> bool {
    let trimmed = line.trim_start();

    if let Some(rest) = trimmed.strip_prefix("APP_DEBUG") {
        let rest = rest.trim_start();
        if let Some(rest) = rest.strip_prefix('=')
            && rest.trim_start().starts_with("true")
        {
            return true;
        }
    }

    if let Some(rest) = trimmed.strip_prefix("DEBUG") {
        let rest = rest.trim_start();
        if let Some(rest) = rest.strip_prefix('=')
            && rest.trim_start().starts_with("True")
        {
            return true;
        }
    }

    let lower = line.to_lowercase();

    (lower.contains("'debug'") || lower.contains("\"debug\"")) && line.contains("=>") && lower.contains("true")
}

/// Never echo a secret back in full: findings are stored and shown in the UI.
fn snippet(content: &str, rule_id: &str) -> String {
    let content = content.trim();

    if rule_id.starts_with("secret-") {
        let prefix: String = content.chars().take(24).collect();
        return format!("{prefix}…[redacted]");
    }

    if content.chars().count() > 200 {
        let truncated: String = content.chars().take(200).collect();
        format!("{truncated}…")
    } else {
        content.to_string()
    }
}

fn matching_rules(content: &str) -> Vec<&'static Rule> {
    if content.len() > 2000 {
        return Vec::new();
    }

    RULES.iter().filter(|rule| (rule.matches)(content)).collect()
}

/// The checks applied to every line of a whole file — used for a full-repository scan, as
/// opposed to only the lines a pull request adds.
pub fn analyze_file(path: &str, content: &str) -> Vec<StoredFinding> {
    let mut findings = Vec::new();

    for (index, line) in content.lines().enumerate() {
        for rule in matching_rules(line) {
            findings.push(StoredFinding {
                category: rule.category,
                severity: rule.severity,
                title: rule.title,
                detail: rule.detail,
                evidence: snippet(line, rule.id),
                remediation: rule.remediation,
                rule: rule.id,
                file: Some(path.to_string()),
                line: index + 1,
                introduced: true,
                confidence: rule.confidence,
            });
        }
    }

    findings
}

/// The same checks, applied to the new side of a pull request's diff: every line the PR adds, as
/// well as the unchanged context lines the unified diff shows around each change — removed lines
/// are never flagged, since they don't exist in the result. A changed variable can introduce a
/// vulnerability into an existing, unmodified line a few rows away (feeding an unchanged
/// `db::query()` call, say), so limiting the scan to only `+`-prefixed lines would miss it; the
/// surrounding context the diff already provides closes most of that gap without fetching the
/// whole file. Context-line findings are marked `introduced: false` so callers can treat them as
/// informational rather than something this PR caused.
///
/// Parses unified-diff format: `+++ b/path` headers name the file, `@@ -x,y +a,b @@` hunk headers
/// give the starting line number of the new side, and each `+`/` `-prefixed line advances that
/// counter by one.
pub fn analyze_diff(diff: &str) -> Vec<StoredFinding> {
    let mut findings = Vec::new();
    let mut file: Option<String> = None;
    let mut line: usize = 0;

    for row in diff.lines() {
        if let Some(rest) = row.strip_prefix("+++ ") {
            let path = rest.strip_prefix("b/").unwrap_or(rest);
            file = (path != "/dev/null").then(|| path.to_string());
            continue;
        }

        if row.starts_with("--- ") || row.starts_with("diff --git") {
            continue;
        }

        if let Some(new_start) = parse_hunk_header(row) {
            line = new_start;
            continue;
        }

        let (content, introduced) = if let Some(content) = row.strip_prefix('+') {
            (Some(content), true)
        } else if let Some(content) = row.strip_prefix(' ') {
            (Some(content), false)
        } else {
            (None, false)
        };

        let Some(content) = content else { continue };

        for rule in matching_rules(content) {
            findings.push(StoredFinding {
                category: rule.category,
                severity: rule.severity,
                title: rule.title,
                detail: rule.detail,
                evidence: snippet(content, rule.id),
                remediation: rule.remediation,
                rule: rule.id,
                file: file.clone(),
                line,
                introduced,
                confidence: rule.confidence,
            });
        }

        line += 1;
    }

    findings
}

/// Parses a `@@ -x,y +a,b @@` hunk header, returning the new side's starting line (`a`).
fn parse_hunk_header(row: &str) -> Option<usize> {
    let rest = row.strip_prefix("@@ -")?;
    let (_, rest) = rest.split_once(' ')?;
    let rest = rest.strip_prefix('+')?;
    let plus_side = rest.split([' ', ',']).next()?;

    plus_side.parse().ok()
}

/// Recounts findings by severity — used after a caller drops some findings (a rule exception, a
/// baseline match) so the stored counts stay consistent with what's actually kept.
pub fn count_by_severity(findings: &[StoredFinding]) -> (i32, i32, i32, i32) {
    let mut critical = 0;
    let mut high = 0;
    let mut medium = 0;
    let mut low = 0;

    for finding in findings {
        match finding.severity {
            "critical" => critical += 1,
            "high" => high += 1,
            "medium" => medium += 1,
            _ => low += 1,
        }
    }

    (critical, high, medium, low)
}

fn severity_rank(severity: &str) -> u8 {
    match severity {
        "critical" => 0,
        "high" => 1,
        "medium" => 2,
        _ => 3,
    }
}

fn is_scannable(path: &str) -> bool {
    for prefix in SKIP_PREFIXES {
        if path.starts_with(prefix) || path.contains(&format!("/{prefix}")) {
            return false;
        }
    }

    if path.rsplit('/').next() == Some(".env") {
        return true;
    }

    let extension = path.rsplit('.').next().unwrap_or("").to_lowercase();

    SCANNABLE_EXTENSIONS.contains(&extension.as_str())
}

pub struct ScanResult {
    pub files_scanned_count: usize,
    pub findings: Vec<StoredFinding>,
    pub critical_count: i32,
    pub high_count: i32,
    pub medium_count: i32,
    pub low_count: i32,
}

/// Scans a GitHub-connected repository's files for the same static security issues the PR
/// review bot checks on new lines.
pub async fn scan(installation_id: &str, full_name: &str) -> laravel::Result<ScanResult> {
    let all_paths = github_app_client::repository_file_paths(installation_id, full_name).await?;

    let paths: Vec<String> = all_paths
        .into_iter()
        .filter(|path| is_scannable(path))
        .take(MAX_FILES)
        .collect();

    let mut findings = Vec::new();

    for path in &paths {
        let Some(content) = github_app_client::file_contents(installation_id, full_name, path).await? else {
            continue;
        };

        findings.extend(analyze_file(path, &content));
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

    findings.truncate(MAX_STORED);

    Ok(ScanResult {
        files_scanned_count: paths.len(),
        findings,
        critical_count,
        high_count,
        medium_count,
        low_count,
    })
}
