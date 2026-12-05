use serde::Serialize;

use crate::models::{Membership, Team, TeamRole};

/// The shape of a team as sent to the frontend alongside the viewer's own
/// role on it, so a page never has to ask the server a second time just to
/// know whether the current user can manage this particular team.
#[derive(Clone, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct UserTeam {
    pub id: i64,
    pub name: String,
    pub slug: String,
    pub is_personal: bool,
    pub role: TeamRole,
    pub role_label: &'static str,
    pub is_current: bool,
}

impl UserTeam {
    pub fn new(team: &Team, membership: &Membership, is_current: bool) -> Self {
        Self {
            id: team.id,
            name: team.name.clone(),
            slug: team.slug.clone(),
            is_personal: team.is_personal,
            role: membership.role,
            role_label: membership.role.label(),
            is_current,
        }
    }
}
