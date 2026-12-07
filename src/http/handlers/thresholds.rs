use laravel::model::create;
use laravel::prelude::*;

use crate::models::{Project, Threshold};

const VALID_TYPES: [&str; 5] = ["route", "job", "command", "scheduled-task", "query"];

#[laravel::input]
#[validate(authenticated)]
pub struct StoreThreshold {
    #[validate(required, one_of("route", "job", "command", "scheduled-task", "query"))]
    r#type: String,
    #[validate(required, max_length(255))]
    key: String,
    #[validate(required, min_value(1))]
    value: i32,
}

/// Adds a performance threshold — exceeding it on a future ingested record creates (or bumps) an
/// Issue, the same way an exception does. See `jobs::process_ingested_records` for the check.
pub async fn store(project: Project, Valid(form): Valid<StoreThreshold>) -> laravel::Result<Redirect> {
    laravel::abort_unless(VALID_TYPES.contains(&form.r#type.as_str()), 422)?;

    create!(Threshold {
        project: &project,
        r#type: form.r#type,
        key: form.key,
        value: form.value
    })
    .await?;

    Ok(Redirect::back())
}

pub async fn destroy(project: Project, threshold: Threshold) -> laravel::Result<Redirect> {
    laravel::abort_unless(threshold.project_id == project.id, 404)?;

    Threshold::query()
        .filter(Threshold::id.eq(threshold.id))
        .delete()
        .await?;

    Ok(Redirect::back())
}
