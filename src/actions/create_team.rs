use laravel::model::{create, joined};

use crate::models::{Membership, Team, TeamRole, User};

/// Creates a team and makes `user` its owner, switching their current team to
/// it. Used by registration (a personal team) and the "create a team" page
/// (a shared one).
pub async fn create_team(user: &mut User, name: &str, is_personal: bool) -> laravel::Result<Team> {
    let team = create!(Team { name, is_personal, .. }).await?;

    team.members()
        .attach((&*user, joined!(Membership { role: TeamRole::Owner })))
        .await?;

    user.switch_team(&team).await?;

    Ok(team)
}
