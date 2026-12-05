use laravel::auth::Authenticated;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::{Team, User};

/// Lets only members of `{team}` through, and switches the user's current
/// team to it so the rest of the request (and the next page's shared props)
/// see the team the URL is actually about.
#[middleware]
pub async fn ensure_team_membership(
    Authenticated(mut user): Authenticated<User>,
    team: Team,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    laravel::abort_if(user.team_role(&team).await?.is_none(), 403)?;

    if !user.is_current_team(&team) {
        user.switch_team(&team).await?;
    }

    Ok(next.run(request).await)
}
