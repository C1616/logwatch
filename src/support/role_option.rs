use serde::Serialize;

use crate::models::TeamRole;

#[derive(Serialize)]
pub struct RoleOption {
    pub value: TeamRole,
    pub label: &'static str,
}

impl RoleOption {
    pub fn assignable() -> Vec<Self> {
        TeamRole::assignable()
            .iter()
            .map(|&role| Self {
                value: role,
                label: role.label(),
            })
            .collect()
    }
}
