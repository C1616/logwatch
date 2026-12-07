use laravel::auth::Authenticated;
use laravel::model::joined;
use laravel::prelude::*;

use crate::models::{Membership, Team, TeamPermission, TeamRole, User};

#[laravel::input]
#[validate(authenticated)]
pub struct UpdateMember {
    #[validate(required)]
    role: TeamRole,
}

pub async fn update(
    Authenticated(acting_user): Authenticated<User>,
    team: Team,
    user: User,
    Valid(form): Valid<UpdateMember>,
) -> laravel::Result<Redirect> {
    let role = acting_user.team_role(&team).await?;
    laravel::abort_unless(
        role.is_some_and(|role| role.has_permission(TeamPermission::UpdateMember)),
        403,
    )?;
    laravel::abort_unless(TeamRole::assignable().contains(&form.role), 422)?;

    team.members()
        .update_join_row(&user, joined!(Membership { role: form.role }))
        .await?;

    Ok(Redirect::to(format!("/settings/teams/{}", team.slug)))
}

pub async fn destroy(
    Authenticated(acting_user): Authenticated<User>,
    team: Team,
    mut user: User,
) -> laravel::Result<Redirect> {
    let role = acting_user.team_role(&team).await?;
    laravel::abort_unless(
        role.is_some_and(|role| role.has_permission(TeamPermission::RemoveMember)),
        403,
    )?;

    let target_role = team
        .members()
        .joined()
        .find(user.id)
        .await?
        .map(|member| member.join.role);
    laravel::abort_if(target_role == Some(TeamRole::Owner), 403)?;

    team.members().detach(&user).await?;

    if user.is_current_team(&team)
        && let Some(personal_team) = user.personal_team().await?
    {
        user.switch_team(&personal_team).await?;
    }

    Ok(Redirect::to(format!("/settings/teams/{}", team.slug)))
}
