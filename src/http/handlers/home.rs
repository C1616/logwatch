use laravel::auth::Auth;
use laravel::prelude::*;

use crate::models::User;

pub async fn show(auth: Auth<User>) -> laravel::Result<Redirect> {
    Ok(if auth.check().await? {
        Redirect::to("/dashboard")
    } else {
        Redirect::to("/login")
    })
}
