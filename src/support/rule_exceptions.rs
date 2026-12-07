use std::collections::HashSet;

use crate::models::RuleException;
use crate::support::repo_scanner::StoredFinding;

/// Every rule currently suppressed on a repository — a code scan or PR review drops any finding
/// whose rule is in this set, rather than reporting the same accepted/false-positive issue again
/// on every run.
pub async fn active_rules(connected_repository_id: i64) -> laravel::Result<HashSet<String>> {
    let rules: Vec<String> = RuleException::query()
        .filter(RuleException::connected_repository_id.eq(connected_repository_id))
        .pluck(RuleException::rule)
        .await?;

    Ok(rules.into_iter().collect())
}

/// Drops findings whose rule is excluded, leaving the rest untouched.
pub fn filter(findings: &mut Vec<StoredFinding>, excluded: &HashSet<String>) {
    if excluded.is_empty() {
        return;
    }

    findings.retain(|finding| !excluded.contains(finding.rule));
}
