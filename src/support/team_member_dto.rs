use serde::Serialize;

use crate::models::{TeamRole, User};

/// A team member as sent to the `teams/edit` page: a user plus the role they
/// hold on that particular team.
#[derive(Serialize)]
pub struct TeamMemberDto {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub avatar: Option<String>,
    pub role: TeamRole,
    pub role_label: &'static str,
}

impl TeamMemberDto {
    pub fn new(user: &User, role: TeamRole) -> Self {
        Self {
            id: user.id,
            name: user.name.clone(),
            email: user.email.clone(),
            avatar: None,
            role,
            role_label: role.label(),
        }
    }
}
