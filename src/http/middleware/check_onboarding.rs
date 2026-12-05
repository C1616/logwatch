use laravel::auth::Auth;
use laravel::http::{Next, Request, Response, middleware};
use laravel::prelude::*;

use crate::models::{Team, User};

/// Funnels a signed-in user through team creation, then project creation,
/// then the first-run onboarding wizard, before letting them reach
/// anything else.
#[middleware]
pub async fn check_onboarding(auth: Auth<User>, request: Request, next: Next) -> laravel::Result<Response> {
    let Some(mut user) = auth.user().await? else {
        return Ok(next.run(request).await);
    };

    let path = request.path().to_owned();

    // The GitHub App install callback can land here before `onboarded_at` is
    // set (it fires mid-wizard, from step 2), and must reach its own handler
    // to record the installation before anything redirects the user away.
    if path == "/logout" || path == "/github/callback" {
        return Ok(next.run(request).await);
    }

    if user.teams().count().await? == 0 {
        if path.starts_with("/teams") || path.starts_with("/settings/teams") {
            return Ok(next.run(request).await);
        }

        return Ok(Redirect::to("/teams/create").into_response());
    }

    if user.current_team_id.is_none() {
        if let Some(first) = user.teams().get().await?.into_iter().next() {
            user.switch_team(&first).await?;
        }
    }

    let current_team = match user.current_team_id {
        Some(id) => Team::find(id).await?,
        None => None,
    };

    if let Some(team) = &current_team {
        let has_project = team.projects().count().await? > 0;

        if !has_project
            && !path.starts_with(&format!("/{}/projects", team.slug))
            && !path.starts_with("/teams")
            && !path.starts_with("/settings/teams")
        {
            return Ok(Redirect::to(format!("/{}/projects/create", team.slug)).into_response());
        }

        if has_project && user.onboarded_at.is_none() && !path.starts_with("/onboarding") {
            return Ok(Redirect::to("/onboarding").into_response());
        }
    }

    Ok(next.run(request).await)
}
