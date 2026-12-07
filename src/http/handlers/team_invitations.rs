use laravel::auth::Authenticated;
use laravel::model::create;
use laravel::prelude::*;
use laravel::time::{Dates, ToSpan};

use crate::jobs::SendTeamInvitation;
use crate::models::{Team, TeamInvitation, TeamPermission, TeamRole, User};

#[laravel::input]
#[validate(authenticated)]
pub struct CreateInvitation {
    #[transform(lowercase)]
    #[validate(required, email, max_length(255))]
    email: String,
    #[validate(required)]
    role: TeamRole,
}

pub async fn store(
    Authenticated(user): Authenticated<User>,
    team: Team,
    Valid(form): Valid<CreateInvitation>,
) -> laravel::Result<Redirect> {
    let role = user.team_role(&team).await?;
    laravel::abort_unless(
        role.is_some_and(|role| role.has_permission(TeamPermission::CreateInvitation)),
        403,
    )?;

    let is_member = team
        .members()
        .joined()
        .get()
        .await?
        .iter()
        .any(|member| member.email.eq_ignore_ascii_case(&form.email));
    laravel::abort_if(is_member, 422)?;

    let has_pending_invitation = team
        .invitations()
        .filter(
            TeamInvitation::email.eq(&form.email)
                & TeamInvitation::accepted_at.is_null()
                & (TeamInvitation::expires_at.is_null() | TeamInvitation::expires_at.gt(laravel::now().timestamp())),
        )
        .exists()
        .await?;
    laravel::abort_if(has_pending_invitation, 422)?;

    let invitation = create!(TeamInvitation {
        team: &team,
        email: &form.email,
        role: form.role,
        invited_by: Some(user.id),
        expires_at: laravel::now().timestamp().plus(3.days()),
    })
    .await?;

    SendTeamInvitation {
        email: form.email,
        team_name: team.name,
        role_label: form.role.label().to_string(),
        code: invitation.code,
    }
    .dispatch()
    .await?;

    Ok(Redirect::to(format!("/settings/teams/{}", team.slug)))
}

pub async fn destroy(
    Authenticated(user): Authenticated<User>,
    team: Team,
    invitation: TeamInvitation,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(invitation.team_id == team.id, 404)?;

    let role = user.team_role(&team).await?;
    laravel::abort_unless(
        role.is_some_and(|role| role.has_permission(TeamPermission::CancelInvitation)),
        403,
    )?;

    TeamInvitation::query()
        .filter(TeamInvitation::id.eq(invitation.id))
        .delete()
        .await?;

    Ok(Redirect::to(format!("/settings/teams/{}", team.slug)))
}
