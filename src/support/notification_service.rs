use laravel::mail::{self, Message};
use laravel::model::create;
use serde::Deserialize;

use crate::models::{Notification, Project, Team, User};

const SEVERITY_ORDER: [&str; 4] = ["critical", "high", "medium", "low"];

/// A user's own channel/severity preferences — defaulted sensibly (critical/high always emailed,
/// medium/low opt-in, failures/assignments/expiring-exception reminders on by default) so a user
/// who never visits the preferences page still gets the notifications the doc calls "must notify."
/// In-app notifications are never gated by preference — they're the always-on baseline channel;
/// only email is optional.
#[derive(Deserialize)]
pub struct NotificationPreferences {
    #[serde(default = "default_email_severity_threshold")]
    pub email_severity_threshold: String,
    #[serde(default = "default_true")]
    pub email_scan_failures: bool,
    #[serde(default)]
    pub email_scan_completion: bool,
    #[serde(default = "default_true")]
    pub email_assignments: bool,
    #[serde(default = "default_true")]
    pub email_expiring_exceptions: bool,
    #[serde(default = "default_true")]
    pub email_slow_performance: bool,
}

fn default_true() -> bool {
    true
}

fn default_email_severity_threshold() -> String {
    "high".to_string()
}

impl Default for NotificationPreferences {
    fn default() -> Self {
        Self {
            email_severity_threshold: default_email_severity_threshold(),
            email_scan_failures: true,
            email_scan_completion: false,
            email_assignments: true,
            email_expiring_exceptions: true,
            email_slow_performance: true,
        }
    }
}

impl NotificationPreferences {
    pub fn of(user: &User) -> Self {
        serde_json::from_value(user.notification_preferences_value()).unwrap_or_default()
    }

    fn email_for_severity(&self, severity: Option<&str>) -> bool {
        let Some(severity) = severity else { return true };

        if self.email_severity_threshold == "none" {
            return false;
        }

        let Some(threshold_index) = SEVERITY_ORDER
            .iter()
            .position(|level| *level == self.email_severity_threshold)
        else {
            return true;
        };
        let Some(severity_index) = SEVERITY_ORDER.iter().position(|level| *level == severity) else {
            return true;
        };

        severity_index <= threshold_index
    }

    /// The single place that knows which preference field gates which notification `kind` — call
    /// sites just supply a kind/severity and never need to know the gating rule themselves.
    fn should_email(&self, kind: &str, severity: Option<&str>) -> bool {
        match kind {
            "finding_critical" | "finding_reopened" | "finding_fixed" | "pr_review_failed" => {
                self.email_for_severity(severity)
            }
            "finding_assigned" => self.email_assignments,
            "scan_failed" => self.email_scan_failures,
            "scan_completed" => self.email_scan_completion,
            "exception_expiring" => self.email_expiring_exceptions,
            "slow_performance" => self.email_slow_performance,
            _ => true,
        }
    }
}

/// One notification to create — source-agnostic, the same shape Code Scans, PR Reviews, Supply
/// Chain, Connected Repositories and Findings all funnel through.
pub struct NotifyInput<'a> {
    pub kind: &'static str,
    pub severity: Option<&'a str>,
    pub title: String,
    pub body: String,
    pub url: Option<String>,
    /// Together with `kind`, what this notification is "about" — lets `notify_one` skip creating
    /// a duplicate for a user who's already been notified about this exact event.
    pub related_type: Option<&'static str>,
    pub related_id: Option<i64>,
}

async fn already_notified(
    user_id: i64,
    kind: &str,
    related_type: Option<&str>,
    related_id: Option<i64>,
) -> laravel::Result<bool> {
    let (Some(related_type), Some(related_id)) = (related_type, related_id) else {
        return Ok(false);
    };

    Notification::query()
        .filter(
            Notification::user_id.eq(user_id)
                & Notification::kind.eq(kind)
                & Notification::related_type.eq(related_type)
                & Notification::related_id.eq(related_id),
        )
        .exists()
        .await
}

async fn notify_one(
    user: &User,
    team: &Team,
    project: Option<&Project>,
    input: &NotifyInput<'_>,
) -> laravel::Result<()> {
    if already_notified(user.id, input.kind, input.related_type, input.related_id).await? {
        return Ok(());
    }

    create!(Notification {
        user_id: user.id,
        team_id: team.id,
        project_id: project.map(|project| project.id),
        kind: input.kind.to_string(),
        title: input.title.clone(),
        body: input.body.clone(),
        url: input.url.clone(),
        severity: input.severity.map(str::to_string),
        related_type: input.related_type.map(str::to_string),
        related_id: input.related_id,
    })
    .await?;

    let preferences = NotificationPreferences::of(user);
    if preferences.should_email(input.kind, input.severity) {
        let mut text = input.body.clone();
        if let Some(url) = &input.url {
            text.push_str(&format!("\n\nView it in Logwatch:\n{url}"));
        }

        let _ = mail::to(&user.email)
            .send(Message::new().subject(input.title.clone()).text(text))
            .await;
    }

    Ok(())
}

/// Notifies every member of the project's team — the default for team-wide security events
/// (a new critical finding, a failed scan, a failed PR review) that anyone on the team should see.
pub async fn notify_team(project: &Project, input: NotifyInput<'_>) -> laravel::Result<()> {
    let Some(team) = Team::find(project.team_id).await? else {
        return Ok(());
    };
    let members = team.members().joined().get().await?;

    for member in members {
        notify_one(&member.model, &team, Some(project), &input).await?;
    }

    Ok(())
}

/// Notifies exactly one user — used for assignment-specific events, where only the assignee (not
/// the whole team) needs to know.
pub async fn notify_user(user_id: i64, project: &Project, input: NotifyInput<'_>) -> laravel::Result<()> {
    let Some(user) = User::find(user_id).await? else {
        return Ok(());
    };
    let Some(team) = Team::find(project.team_id).await? else {
        return Ok(());
    };

    notify_one(&user, &team, Some(project), &input).await
}

/// Shared by every scan job's `Err`/`failed` branch — "Connected Repositories: Automatic scan
/// fails" from the alerts doc — so each of the five scanners (and PR review) doesn't repeat the
/// same project/team lookup and notification shape. `related_id` should be the scan row's own id,
/// not the repository's, so a repository that fails scan after scan still gets a fresh alert each
/// time rather than being deduplicated against its first-ever failure.
pub async fn notify_scan_failed(
    project_id: i64,
    scanner_label: &str,
    repository_name: &str,
    scan_id: i64,
    error: &str,
) {
    let Ok(Some(project)) = Project::find(project_id).await else {
        return;
    };
    let Ok(Some(team)) = Team::find(project.team_id).await else {
        return;
    };

    let url = format!(
        "{}/{}/{}/repositories",
        laravel::config().app.url,
        team.slug,
        project.slug
    );

    let _ = notify_team(
        &project,
        NotifyInput {
            kind: "scan_failed",
            severity: None,
            title: format!("{scanner_label} scan failed for {repository_name}"),
            body: format!("{scanner_label} scan for {repository_name} failed: {error}"),
            url: Some(url),
            related_type: Some("scan_failure"),
            related_id: Some(scan_id),
        },
    )
    .await;
}
