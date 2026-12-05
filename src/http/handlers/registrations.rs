use laravel::auth::Auth;
use laravel::hash::Password;
use laravel::inertia::{self, Page, props};
use laravel::model::create;
use laravel::prelude::*;

use crate::actions::create_team;
use crate::http::handlers::dashboard;
use crate::models::User;

pub async fn create_page() -> Page {
    inertia::render("auth/register", props! {})
}

#[laravel::input]
#[validate(anyone)]
pub struct Register {
    #[validate(required, max_length(255))]
    name: String,
    #[transform(lowercase)]
    #[validate(required, email, unique(User::email))]
    email: String,
    #[validate(required, password, confirmed)]
    password: Password,
}

pub async fn store(auth: Auth<User>, Valid(form): Valid<Register>) -> laravel::Result<Redirect> {
    let mut user = create!(User {
        name: &form.name,
        email: &form.email,
        password: &form.password,
    })
    .await?;

    let team_name = format!("{}'s Team", user.name);

    create_team(&mut user, &team_name, true).await?;

    auth.login(&user).await?;

    Ok(Redirect::intended(dashboard::show, ()))
}
