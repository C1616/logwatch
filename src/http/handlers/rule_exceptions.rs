use laravel::model::create;
use laravel::prelude::*;

use crate::models::{ConnectedRepository, Project, RuleException, User};

#[laravel::input]
#[validate(authenticated)]
pub struct StoreRuleException {
    #[validate(required)]
    rule: String,
    #[validate(required)]
    reason: String,
}

/// Suppresses a rule on a repository, so it stops being reported on future code scans and PR
/// reviews. Silently no-ops if the rule is already suppressed (unique on repository + rule).
pub async fn store(
    Authenticated(user): Authenticated<User>,
    project: Project,
    repository: ConnectedRepository,
    Valid(form): Valid<StoreRuleException>,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;

    let exists = RuleException::query()
        .filter(RuleException::connected_repository_id.eq(repository.id) & RuleException::rule.eq(&form.rule))
        .exists()
        .await?;

    if !exists {
        create!(RuleException {
            repository: &repository,
            rule: form.rule,
            reason: form.reason,
            created_by: Some(user.id)
        })
        .await?;
    }

    Ok(Redirect::back())
}

pub async fn destroy(
    project: Project,
    repository: ConnectedRepository,
    rule_exception: RuleException,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(repository.project_id == project.id, 404)?;
    laravel::abort_unless(rule_exception.connected_repository_id == repository.id, 404)?;

    RuleException::query()
        .filter(RuleException::id.eq(rule_exception.id))
        .delete()
        .await?;

    Ok(Redirect::back())
}
