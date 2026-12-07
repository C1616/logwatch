use laravel::inertia::{self, Page, props};
use laravel::model::update;
use laravel::prelude::*;
use serde_json::{Value, json};

use crate::models::{Notification, Project, Team, User};
use crate::support::notification_service::NotificationPreferences;

/// Most notifications shown on the full notifications page at once.
const MAX_NOTIFICATIONS_SHOWN: usize = 100;

fn notification_json(notification: &Notification, team_slug: Option<&str>, project_slug: Option<&str>) -> Value {
    json!({
        "id": notification.id,
        "kind": notification.kind,
        "title": notification.title,
        "body": notification.body,
        "url": notification.url,
        "severity": notification.severity,
        "read": notification.read_at.is_some(),
        "created_at": notification.created_at,
        "team_slug": team_slug,
        "project_slug": project_slug,
    })
}

/// The in-app notification centre: every notification for the signed-in user, newest first,
/// across every team/project they belong to — not scoped to the current project, since a
/// notification bell should surface everything that needs attention regardless of which project
/// happens to be open right now.
pub async fn index(Authenticated(user): Authenticated<User>) -> laravel::Result<Page> {
    let notifications = Notification::query()
        .filter(Notification::user_id.eq(user.id))
        .latest(Notification::id)
        .limit(MAX_NOTIFICATIONS_SHOWN as u64)
        .get()
        .await?;

    let notifications = attach_slugs(notifications).await?;

    let unread_count = Notification::query()
        .filter(Notification::user_id.eq(user.id) & Notification::read_at.is_null())
        .count()
        .await?;

    Ok(inertia::render(
        "notifications/index",
        props! {
            notifications,
            unreadCount => unread_count,
            preferences => preferences_json(&user),
        },
    ))
}

/// A small, read-only slice for the bell dropdown — fetched client-side on open rather than on
/// every page load, so the shared `unreadNotificationsCount` prop (cheap: just a count) stays the
/// only per-page-load notification cost.
pub async fn recent(Authenticated(user): Authenticated<User>) -> laravel::Result<Json<Value>> {
    let notifications = Notification::query()
        .filter(Notification::user_id.eq(user.id))
        .latest(Notification::id)
        .limit(8)
        .get()
        .await?;

    let notifications = attach_slugs(notifications).await?;
    let unread_count = Notification::query()
        .filter(Notification::user_id.eq(user.id) & Notification::read_at.is_null())
        .count()
        .await?;

    Ok(Json(
        json!({ "notifications": notifications, "unread_count": unread_count }),
    ))
}

async fn attach_slugs(notifications: Vec<Notification>) -> laravel::Result<Vec<Value>> {
    let mut rows = Vec::with_capacity(notifications.len());

    for notification in notifications {
        let project = match notification.project_id {
            Some(id) => Project::find(id).await?,
            None => None,
        };
        let team = match &project {
            Some(project) => Team::find(project.team_id).await?,
            None => None,
        };

        rows.push(notification_json(
            &notification,
            team.as_ref().map(|team| team.slug.as_str()),
            project.as_ref().map(|project| project.slug.as_str()),
        ));
    }

    Ok(rows)
}

pub async fn mark_read(
    Authenticated(user): Authenticated<User>,
    mut notification: Notification,
) -> laravel::Result<Redirect> {
    laravel::abort_unless(notification.user_id == user.id, 404)?;

    if notification.read_at.is_none() {
        update!(notification {
            read_at: Some(laravel::now().timestamp())
        })
        .await?;
    }

    Ok(Redirect::back())
}

pub async fn mark_all_read(Authenticated(user): Authenticated<User>) -> laravel::Result<Redirect> {
    let unread = Notification::query()
        .filter(Notification::user_id.eq(user.id) & Notification::read_at.is_null())
        .get()
        .await?;

    let now = laravel::now().timestamp();
    for mut notification in unread {
        update!(notification { read_at: Some(now) }).await?;
    }

    Ok(Redirect::back())
}

fn preferences_json(user: &User) -> Value {
    let preferences: NotificationPreferences =
        serde_json::from_value(user.notification_preferences_value()).unwrap_or_default();

    json!({
        "email_severity_threshold": preferences.email_severity_threshold,
        "email_scan_failures": preferences.email_scan_failures,
        "email_scan_completion": preferences.email_scan_completion,
        "email_assignments": preferences.email_assignments,
        "email_expiring_exceptions": preferences.email_expiring_exceptions,
        "email_slow_performance": preferences.email_slow_performance,
    })
}

#[laravel::input]
#[validate(authenticated)]
pub struct UpdatePreferences {
    email_severity_threshold: String,
    email_scan_failures: bool,
    email_scan_completion: bool,
    email_assignments: bool,
    email_expiring_exceptions: bool,
    email_slow_performance: bool,
}

pub async fn update_preferences(
    Authenticated(mut user): Authenticated<User>,
    Valid(form): Valid<UpdatePreferences>,
) -> laravel::Result<Redirect> {
    let value = json!({
        "email_severity_threshold": form.email_severity_threshold,
        "email_scan_failures": form.email_scan_failures,
        "email_scan_completion": form.email_scan_completion,
        "email_assignments": form.email_assignments,
        "email_expiring_exceptions": form.email_expiring_exceptions,
        "email_slow_performance": form.email_slow_performance,
    });

    update!(user {
        notification_preferences: Some(value.to_string())
    })
    .await?;

    Ok(Redirect::back())
}
