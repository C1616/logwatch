use laravel::auth::Authenticated;
use laravel::prelude::*;
use laravel::time::ToSpan;
use laravel::validation::Sometimes;

use crate::models::{Finding, Project, User};
use crate::support::finding_service::{self, FindingUpdate};

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateFinding {
    status: Option<String>,
    assigned_to: Sometimes<Option<i64>>,
    resolution_reason: Option<String>,
    /// Days from now until an `accepted` risk expires. `Missing` leaves it alone,
    /// `Present(None)` clears it (used when the status changes away from `accepted`).
    accepted_until_days: Sometimes<Option<i64>>,
}

pub async fn update(
    project: Project,
    finding: Finding,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<UpdateFinding>,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(finding.project_id == project.id, 404)?;

    let accepted_until = form
        .accepted_until_days
        .present()
        .copied()
        .map(|days| days.map(|days| laravel::now().plus(days.days()).timestamp()));

    finding_service::update_finding(
        finding,
        FindingUpdate {
            status: form.status,
            assigned_to: form.assigned_to.present().copied(),
            resolution_reason: form.resolution_reason,
            accepted_until,
        },
        Some(user.id),
    )
    .await?;

    Ok(Redirect::back())
}

#[laravel::input]
#[validate(authenticated)]
pub struct CommentOnFinding {
    #[validate(required)]
    comment: String,
}

pub async fn comment(
    project: Project,
    finding: Finding,
    Authenticated(user): Authenticated<User>,
    Valid(form): Valid<CommentOnFinding>,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(finding.project_id == project.id, 404)?;

    finding_service::add_comment(finding.id, Some(user.id), form.comment).await?;

    Ok(Redirect::back())
}
