use laravel::auth::Authenticated;
use laravel::http::{Next, Request, Response, middleware};

use crate::models::User;

#[middleware]
pub async fn ensure_instance_operator(
    user: Authenticated<User>,
    request: Request,
    next: Next,
) -> laravel::Result<Response> {
    laravel::abort_unless(user.is_instance_operator(), 403)?;

    Ok(next.run(request).await)
}
