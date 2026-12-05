use laravel::console::{Console, command};
use laravel::model::update;

use crate::models::User;

/// Reset a user's password — useful when nobody has the current one (e.g. right after a
/// migration from the PHP app, whose password hashes carried over but whose plaintext didn't).
#[command("password:reset")]
async fn password_reset(
    /// User id or email.
    identifier: String,
    /// The new password.
    password: String,
    console: &mut Console,
) -> laravel::Result<u8> {
    let found = match identifier.parse::<i64>() {
        Ok(id) => User::find(id).await?,
        Err(_) => User::query().filter(User::email.eq(&identifier)).first().await?,
    };

    let Some(mut user) = found else {
        console.error(format!("User [{identifier}] not found."));
        return Ok(1);
    };

    let hash = laravel::hash::make(&password).await?;
    update!(user { password: hash }).await?;

    console.info(format!("Password reset for {}.", user.email));

    Ok(0)
}
