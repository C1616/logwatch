use serde::Serialize;

use crate::models::{TeamPermission, TeamRole};

/// The viewer's own permissions on a specific team, computed once on the
/// server so the frontend never has to re-derive them from a raw role.
#[derive(Clone, Copy, Serialize)]
#[serde(rename_all = "camelCase")]
pub struct TeamPermissions {
    pub can_update_team: bool,
    pub can_delete_team: bool,
    pub can_add_member: bool,
    pub can_update_member: bool,
    pub can_remove_member: bool,
    pub can_create_invitation: bool,
    pub can_cancel_invitation: bool,
}

impl TeamPermissions {
    pub fn for_role(role: Option<TeamRole>) -> Self {
        let has = |permission: TeamPermission| role.is_some_and(|role| role.has_permission(permission));

        Self {
            can_update_team: has(TeamPermission::UpdateTeam),
            can_delete_team: has(TeamPermission::DeleteTeam),
            can_add_member: has(TeamPermission::AddMember),
            can_update_member: has(TeamPermission::UpdateMember),
            can_remove_member: has(TeamPermission::RemoveMember),
            can_create_invitation: has(TeamPermission::CreateInvitation),
            can_cancel_invitation: has(TeamPermission::CancelInvitation),
        }
    }
}
