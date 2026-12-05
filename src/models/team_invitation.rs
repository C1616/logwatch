use laravel::model::{BelongsTo, Draft, Hooks, model};
use laravel::prelude::*;
use laravel::str;
use laravel::time::Timestamp;

use crate::models::{Team, User};
use crate::models::membership::TeamRole;

#[model(hooks, route_key = "code")]
pub struct TeamInvitation {
    pub id: i64,
    pub team_id: i64,
    pub email: String,
    pub role: TeamRole,
    pub code: String,
    pub invited_by: Option<i64>,
    pub expires_at: Option<Timestamp>,
    pub accepted_at: Option<Timestamp>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub team: BelongsTo<Team>,
    #[belongs_to(foreign_key = "invited_by")]
    pub inviter: BelongsTo<Option<User>>,
}

impl TeamInvitation {
    pub fn is_accepted(&self) -> bool {
        self.accepted_at.is_some()
    }

    pub fn is_expired(&self) -> bool {
        self.expires_at.is_some_and(|at| at.is_past())
    }

    pub fn is_pending(&self) -> bool {
        !self.is_accepted() && !self.is_expired()
    }
}

impl Hooks for TeamInvitation {
    async fn creating(invitation: &mut Draft<Self>) -> laravel::Result<()> {
        let needs_code = invitation.get(TeamInvitation::code).is_none_or(|code| code.is_empty());

        if needs_code {
            invitation.set(TeamInvitation::code, str::random(64));
        }

        Ok(())
    }
}
