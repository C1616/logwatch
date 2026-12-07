use laravel::console::{Console, command};
use laravel::model::update;

use crate::models::User;

/// Grant or revoke Instance Admin (super admin) access for a user.
#[command("super-admin")]
async fn super_admin(
    /// User id or email.
    identifier: String,
    /// Remove super admin access instead of granting it.
    #[arg(long)]
    revoke: bool,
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

    update!(user {
        is_super_admin: !revoke
    })
    .await?;

    if revoke {
        console.info(format!("Revoked super admin access from {}.", user.email));
    } else {
        console.info(format!("Granted super admin access to {}.", user.email));
    }

    Ok(0)
}
