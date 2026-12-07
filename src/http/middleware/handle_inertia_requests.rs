use laravel::inertia::{self, Props, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Notification, Project, Team, User};
use crate::support::UserTeam;

pub struct HandleInertiaRequests;

impl inertia::Middleware for HandleInertiaRequests {
    async fn share(&self, request: &Request) -> laravel::Result<Props> {
        let user: Option<User> = request.user().await?;

        let teams: Vec<UserTeam> = match &user {
            Some(user) => user
                .teams()
                .joined()
                .get()
                .await?
                .iter()
                .map(|team| UserTeam::new(team, &team.join, user.is_current_team(team)))
                .collect(),
            None => Vec::new(),
        };

        let current_team = match request.route("team") {
            Some(slug) => teams.iter().find(|team| team.slug == slug).cloned(),
            None => teams.iter().find(|team| team.is_current).cloned(),
        };

        let projects = match &user {
            Some(user) => {
                let team_ids: Vec<i64> = user.teams().pluck(Team::id).await?;

                Project::query().filter(Project::team_id.is_in(team_ids)).get().await?
            }
            None => Vec::new(),
        };

        let current_project = match (&current_team, request.route("project")) {
            (Some(team), Some(slug)) => {
                Project::query()
                    .filter(Project::team_id.eq(team.id) & Project::slug.eq(slug))
                    .first()
                    .await?
            }
            (Some(team), None) => Project::query().filter(Project::team_id.eq(team.id)).first().await?,
            (None, _) => None,
        };

        let is_instance_operator = user.as_ref().is_some_and(User::is_instance_operator);

        let unread_notifications_count = match &user {
            Some(user) => Notification::query()
                .filter(Notification::user_id.eq(user.id) & Notification::read_at.is_null())
                .count()
                .await
                .unwrap_or(0),
            None => 0,
        };

        Ok(props! {
            name => laravel::config().app.name.clone(),
            status => request.session().ok().and_then(|session| session.get::<String>("status")),
            auth => json!({ "user": &user, "isInstanceOperator": is_instance_operator }),
            sidebarOpen => request.cookie("sidebar_state").is_none_or(|value| value == "true"),
            currentTeam => current_team,
            teams,
            projects,
            currentProject => current_project,
            unreadNotificationsCount => unread_notifications_count,
        })
    }

    fn error_page(&self) -> Option<&str> {
        Some("Error")
    }
}
