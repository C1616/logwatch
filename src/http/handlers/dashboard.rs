use laravel::auth::Authenticated;
use laravel::inertia::{self, Page, props};
use laravel::prelude::*;
use serde_json::json;

use crate::models::{Project, Team, User};
use crate::support::security_dashboard;

/// `CheckOnboarding` has already guaranteed a team, a project, and a
/// finished onboarding wizard by the time this handler runs, so `/dashboard`
/// only has to resolve where that team's own dashboard lives.
#[laravel::auth::page(home)]
pub async fn show(user: Authenticated<User>) -> laravel::Result<Redirect> {
    let team = match user.current_team_id {
        Some(id) => Team::find(id).await?,
        None => None,
    };

    Ok(match team {
        Some(team) => Redirect::to(format!("/{}/dashboard", team.slug)),
        None => Redirect::to("/teams/create"),
    })
}

/// `/{team}/dashboard` has no project in its URL — resolve the team's first project and redirect
/// there, or to project creation if it has none yet.
pub async fn placeholder(team: Team) -> laravel::Result<Redirect> {
    let project = Project::query().filter(Project::team_id.eq(team.id)).first().await?;

    Ok(match project {
        Some(project) => Redirect::to(format!("/{}/{}/dashboard", team.slug, project.slug)),
        None => Redirect::to(format!("/{}/projects/create", team.slug)),
    })
}

/// The project dashboard: a security-first overview built on Code Scans, Supply Chain Scans and
/// PR Reviews — the scan types this port has so far — plus the setup checklist.
pub async fn project_show(_team: Team, project: Project) -> laravel::Result<Page> {
    let dashboard = security_dashboard::for_project(&project).await?;
    let team = Team::find(project.team_id)
        .await?
        .ok_or_else(|| laravel::Error::msg("The project's team no longer exists."))?;
    let setup = crate::support::setup_checklist::for_project(&project, &team).await?;

    Ok(inertia::render(
        "dashboard/index",
        props! {
            security => json!({
                "security_score": dashboard.security.security_score,
                "open_issues": dashboard.security.open_issues,
                "issues_found": dashboard.security.issues_found,
                "fix_rate": dashboard.security.fix_rate,
                "prs_reviewed": dashboard.security.prs_reviewed,
                "pentests": dashboard.security.pentests,
                "has_data": dashboard.security.has_data,
            }),
            repositories_count => dashboard.repositories_count,
            scans_run => dashboard.scans_run,
            prs_reviewed => dashboard.prs_reviewed,
            open_findings => dashboard.severity_counts.total(),
            severity_counts => dashboard.severity_counts,
            recent_findings => dashboard.recent_findings,
            setup,
        },
    ))
}
