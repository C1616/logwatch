use laravel::time::Timestamp;
use serde::Serialize;

use crate::models::{TeamInvitation, TeamRole};

#[derive(Serialize)]
pub struct TeamInvitationDto {
    pub code: String,
    pub email: String,
    pub role: TeamRole,
    pub role_label: &'static str,
    pub created_at: Timestamp,
}

impl From<&TeamInvitation> for TeamInvitationDto {
    fn from(invitation: &TeamInvitation) -> Self {
        Self {
            code: invitation.code.clone(),
            email: invitation.email.clone(),
            role: invitation.role,
            role_label: invitation.role.label(),
            created_at: invitation.created_at,
        }
    }
}
