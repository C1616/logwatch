use laravel::console::{Console, command};
use laravel::db::{self, col};
use laravel::model::update;

use crate::models::{ConnectedRepository, Finding, Project, Team};
use crate::support::notification_service::{self, NotifyInput};

/// Notifies a project's team once when an accepted-risk finding is within 3 days of its review
/// date, so a risk nobody revisits doesn't just silently expire. `reminder_sent_at` keeps this
/// from re-sending the same reminder every day the scheduler runs.
#[command("findings:expiring-exceptions")]
async fn remind_expiring_exceptions(console: &mut Console) -> laravel::Result<()> {
    let expiring = Finding::query()
        .filter(
            Finding::status.eq("accepted")
                & Finding::accepted_until.is_not_null()
                & Finding::reminder_sent_at.is_null()
                & col("accepted_until").le(db::raw!("DATE_ADD(NOW(), INTERVAL 3 DAY)")),
        )
        .get()
        .await?;

    let mut sent = 0;

    for mut finding in expiring {
        let Some(project) = Project::find(finding.project_id).await? else {
            continue;
        };
        let Some(team) = Team::find(project.team_id).await? else {
            continue;
        };
        let repository_name = ConnectedRepository::find(finding.connected_repository_id)
            .await?
            .map(|repository| repository.full_name)
            .unwrap_or_else(|| "a connected repository".to_string());

        let url = format!("{}/{}/{}", laravel::config().app.url, team.slug, project.slug);

        notification_service::notify_team(
            &project,
            NotifyInput {
                kind: "exception_expiring",
                severity: Some(finding.severity.as_str()),
                title: format!("Accepted risk expiring soon in {repository_name}"),
                body: format!(
                    "An accepted-risk finding is due for review soon.\n\nTitle: {}\nSeverity: {}\nAccepted reason: {}",
                    finding.title,
                    finding.severity.to_uppercase(),
                    finding.resolution_reason.as_deref().unwrap_or("—"),
                ),
                url: Some(url),
                related_type: Some("finding_expiring"),
                related_id: Some(finding.id),
            },
        )
        .await?;

        update!(finding {
            reminder_sent_at: Some(laravel::now().timestamp())
        })
        .await?;
        sent += 1;
    }

    console.info(format!("Sent {sent} expiring-exception reminder(s)."));

    Ok(())
}
