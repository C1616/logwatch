use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde_json::json;

use crate::actions::create_team;
use crate::http::handlers::dashboard;
use crate::models::{Team, TeamPermission, User};
use crate::support::{RoleOption, TeamInvitationDto, TeamMemberDto, TeamPermissions, UserTeam};

pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let teams: Vec<UserTeam> = user
        .teams()
        .joined()
        .get()
        .await?
        .iter()
        .map(|team| UserTeam::new(team, &team.join, user.is_current_team(team)))
        .collect();

    Ok(inertia::render("teams/index", props! { teams }))
}

pub async fn create() -> Page {
    inertia::render("teams/create", props! {})
}

#[laravel::input]
#[validate(authenticated)]
pub struct SaveTeam {
    #[validate(required, max_length(255))]
    name: String,
}

pub async fn store(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<SaveTeam>,
) -> laravel::Result<Redirect> {
    create_team(&mut user, &form.name, false).await?;

    Ok(Redirect::intended(dashboard::show, ()))
}

pub async fn edit(Authenticated(user): Authenticated<User>, team: Team) -> laravel::Result<Page> {
    let role = user.team_role(&team).await?;

    let members: Vec<TeamMemberDto> = team
        .members()
        .joined()
        .get()
        .await?
        .into_iter()
        .map(|member| TeamMemberDto::new(&member, member.join.role))
        .collect();

    let invitations: Vec<TeamInvitationDto> = team
        .invitations()
        .filter(crate::models::TeamInvitation::accepted_at.is_null())
        .get()
        .await?
        .iter()
        .map(TeamInvitationDto::from)
        .collect();

    Ok(inertia::render(
        "teams/edit",
        props! {
            team => json!({
                "id": team.id,
                "name": team.name,
                "slug": team.slug,
                "isPersonal": team.is_personal,
            }),
            members,
            invitations,
            permissions => TeamPermissions::for_role(role),
            availableRoles => RoleOption::assignable(),
        },
    ))
}

pub async fn update(
    Authenticated(user): Authenticated<User>,
    mut team: Team,
    Valid(form): Valid<SaveTeam>,
) -> laravel::Result<Redirect> {
    let role = user.team_role(&team).await?;
    laravel::abort_unless(
        role.is_some_and(|role| role.has_permission(TeamPermission::UpdateTeam)),
        403,
    )?;

    update!(team { name: form.name }).await?;

    Ok(Redirect::to(format!("/settings/teams/{}", team.slug)))
}

#[laravel::input]
#[validate(authenticated)]
pub struct DeleteTeam {
    #[validate(required)]
    name: String,
}

pub async fn destroy(
    Authenticated(mut user): Authenticated<User>,
    team: Team,
    Valid(form): Valid<DeleteTeam>,
) -> laravel::Result<Redirect> {
    let role = user.team_role(&team).await?;
    laravel::abort_unless(
        !team.is_personal && role.is_some_and(|role| role.has_permission(TeamPermission::DeleteTeam)),
        403,
    )?;
    laravel::abort_unless(form.name == team.name, 422)?;

    let was_current = user.is_current_team(&team);

    laravel::db::transaction(async |_tx| {
        let others: Vec<User> = User::query()
            .filter(User::current_team_id.eq(team.id) & User::id.ne(user.id))
            .get()
            .await?;

        for mut other in others {
            if let Some(personal_team) = other.personal_team().await? {
                other.switch_team(&personal_team).await?;
            }
        }

        team.invitations().delete().await?;

        // `team.members().delete()` deletes from `users` (the related model's own
        // table), not from the `team_members` pivot — it would destroy every member
        // account. `detach` is the only safe way to clear the pivot rows.
        let member_ids: Vec<i64> = team
            .members()
            .joined()
            .get()
            .await?
            .into_iter()
            .map(|member| member.model.id)
            .collect();
        if !member_ids.is_empty() {
            team.members().detach(member_ids).await?;
        }

        Team::query().filter(Team::id.eq(team.id)).delete().await?;

        Ok(())
    })
    .await?;

    if was_current && let Some(personal_team) = user.personal_team().await? {
        user.switch_team(&personal_team).await?;
    }

    Ok(Redirect::to("/teams"))
}

pub async fn switch(Authenticated(mut user): Authenticated<User>, team: Team) -> laravel::Result<Redirect> {
    laravel::abort_unless(user.switch_team(&team).await?, 403)?;

    Ok(Redirect::back())
}
