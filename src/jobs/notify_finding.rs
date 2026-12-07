use laravel::queue::{Queueable, job};

use crate::models::{ConnectedRepository, Finding, Project, Team};
use crate::support::notification_service::{self, NotifyInput};

#[derive(Queueable)]
pub struct NotifyFinding {
    pub finding_id: i64,
    /// `"new"` (a critical/high finding was just created), `"reopened"` (a previously fixed
    /// finding was detected again), or `"fixed"` (a finding's status just moved to fixed).
    pub event: String,
}

#[job(name = "findings.notify")]
impl NotifyFinding {
    async fn handle(self) -> laravel::Result<()> {
        let Some(finding) = Finding::find(self.finding_id).await? else {
            return Ok(());
        };
        let Some(project) = Project::find(finding.project_id).await? else {
            return Ok(());
        };
        let Some(team) = Team::find(project.team_id).await? else {
            return Ok(());
        };

        let repository_name = ConnectedRepository::find(finding.connected_repository_id)
            .await?
            .map(|repository| repository.full_name)
            .unwrap_or_else(|| "a connected repository".to_string());

        let (kind, verb, headline): (&'static str, &str, &str) = match self.event.as_str() {
            "reopened" => (
                "finding_reopened",
                "reopened",
                "A previously fixed security finding has reappeared",
            ),
            "fixed" => ("finding_fixed", "fixed", "A security finding has been fixed"),
            _ => (
                "finding_critical",
                "detected",
                "A new critical/high security finding was detected",
            ),
        };

        let url = format!(
            "{}/{}/{}/code-scans",
            laravel::config().app.url,
            team.slug,
            project.slug
        );

        let title = format!(
            "{} severity finding {verb} in {repository_name}",
            finding.severity.to_uppercase()
        );
        let body = format!(
            "{headline} in {repository_name}.\n\nSeverity: {}\nTitle: {}\nFile: {}\n\n{}",
            finding.severity.to_uppercase(),
            finding.title,
            finding.file.as_deref().unwrap_or("—"),
            finding.detail
        );

        notification_service::notify_team(
            &project,
            NotifyInput {
                kind,
                severity: Some(finding.severity.as_str()),
                title,
                body,
                url: Some(url),
                related_type: Some("finding"),
                related_id: Some(finding.id),
            },
        )
        .await
    }
}
