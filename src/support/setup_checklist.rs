use serde::Serialize;

use crate::models::{ConnectedRepository, PrReview, Project, Team, TeamInvitation};

#[derive(Serialize)]
pub struct SetupStep {
    pub key: &'static str,
    pub title: &'static str,
    pub description: &'static str,
    pub done: bool,
    pub href: String,
    pub action: &'static str,
}

#[derive(Serialize)]
pub struct Setup {
    pub steps: Vec<SetupStep>,
    pub completed: usize,
    pub total: usize,
}

/// Onboarding steps for a project, each with real completion state.
///
/// Three steps (`pentest`, `ai`, `context`) and `integrations` always read as not-done here,
/// since pentest scanning, the AI provider client, and integrations aren't ported yet.
pub async fn for_project(project: &Project, team: &Team) -> laravel::Result<Setup> {
    let base = format!("/{}/{}", team.slug, project.slug);

    let has_repositories = ConnectedRepository::query()
        .filter(ConnectedRepository::project_id.eq(project.id))
        .exists()
        .await?;
    let has_pr_reviews = PrReview::query()
        .filter(PrReview::project_id.eq(project.id))
        .exists()
        .await?;
    let member_count = team.members().joined().get().await?.len();
    let has_invitations = TeamInvitation::query()
        .filter(TeamInvitation::team_id.eq(team.id))
        .exists()
        .await?;

    let steps = vec![
        SetupStep {
            key: "repositories",
            title: "Connect your repositories",
            description: "Link GitHub or GitLab so Logwatch can test and review your code.",
            done: has_repositories,
            href: format!("{base}/repositories"),
            action: "Connect",
        },
        SetupStep {
            key: "pentest",
            title: "Run your first pentest",
            description: "Scan your app for vulnerabilities. Findings appear on this dashboard.",
            done: false,
            href: format!("{base}/pentest"),
            action: "Start Pentest",
        },
        SetupStep {
            key: "ai",
            title: "Set up AI analysis",
            description: "Add your project URL and an AI provider key for validated, explained findings.",
            done: false,
            href: format!("{base}/settings#ai"),
            action: "Configure",
        },
        SetupStep {
            key: "context",
            title: "Teach it about your app",
            description: "Describe business logic, critical assets, or testing rules so AI-assisted results reflect what actually matters here.",
            done: false,
            href: format!("{base}/settings#ai"),
            action: "Add Context",
        },
        SetupStep {
            key: "pr_reviews",
            title: "Get your first PR security review",
            description: "Open a pull request on a connected repository and Logwatch reviews it.",
            done: has_pr_reviews,
            href: format!("{base}/pr-reviews"),
            action: "View",
        },
        SetupStep {
            key: "integrations",
            title: "Set up integrations",
            description: "Send findings and alerts to Slack, Discord, Telegram, email or a webhook.",
            done: false,
            href: format!("{base}/settings#integrations"),
            action: "Connect",
        },
        SetupStep {
            key: "team",
            title: "Invite your team",
            description: "Bring teammates in to triage findings together.",
            done: member_count > 1 || has_invitations,
            href: format!("/settings/teams/{}", team.slug),
            action: "Invite",
        },
    ];

    let completed = steps.iter().filter(|step| step.done).count();
    let total = steps.len();

    Ok(Setup {
        steps,
        completed,
        total,
    })
}
