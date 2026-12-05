use laravel::model::join_row;
use laravel::prelude::*;
use laravel::time::Timestamp;
use serde::{Deserialize, Serialize};

#[derive(Clone, Copy, Debug, PartialEq, Serialize, Deserialize, Enum)]
#[serde(rename_all = "snake_case")]
pub enum TeamRole {
    Owner,
    Admin,
    Member,
}

impl TeamRole {
    pub fn label(self) -> &'static str {
        match self {
            TeamRole::Owner => "Owner",
            TeamRole::Admin => "Admin",
            TeamRole::Member => "Member",
        }
    }

    pub fn permissions(self) -> &'static [TeamPermission] {
        use TeamPermission::*;

        match self {
            TeamRole::Owner => &[
                UpdateTeam,
                DeleteTeam,
                AddMember,
                UpdateMember,
                RemoveMember,
                CreateInvitation,
                CancelInvitation,
            ],
            TeamRole::Admin => &[UpdateTeam, CreateInvitation, CancelInvitation],
            TeamRole::Member => &[],
        }
    }

    pub fn has_permission(self, permission: TeamPermission) -> bool {
        self.permissions().contains(&permission)
    }

    pub fn level(self) -> u8 {
        match self {
            TeamRole::Owner => 3,
            TeamRole::Admin => 2,
            TeamRole::Member => 1,
        }
    }

    pub fn is_at_least(self, role: TeamRole) -> bool {
        self.level() >= role.level()
    }

    pub fn assignable() -> &'static [TeamRole] {
        &[TeamRole::Admin, TeamRole::Member]
    }
}

#[derive(Clone, Copy, Debug, PartialEq, Eq)]
pub enum TeamPermission {
    UpdateTeam,
    DeleteTeam,
    AddMember,
    UpdateMember,
    RemoveMember,
    CreateInvitation,
    CancelInvitation,
}

#[join_row(table = "team_members")]
pub struct Membership {
    pub role: TeamRole,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
}
