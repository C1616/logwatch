use laravel::auth::{Authenticate, RedirectIfAuthenticated};
use laravel::prelude::*;

use crate::http::handlers::{
    admin, assets, code_scans, coming_soon, dashboard, findings, home, issues, notifications, onboarding, pr_reviews,
    projects, registrations, repositories, rule_exceptions, sessions, supply_chain, team_invitations, team_members,
    teams, thresholds,
};
use crate::http::middleware::{ensure_instance_operator, ensure_team_membership};

pub fn routes(route: &mut Router) {
    route.get("/", home::show);

    route.middleware(RedirectIfAuthenticated).group(|route| {
        route.get("/login", sessions::create);
        route.post("/login", sessions::store);
        route.get("/register", registrations::create_page);
        route.post("/register", registrations::store);
    });

    route.middleware(Authenticate).group(|route| {
        route.post("/logout", sessions::destroy);

        route.get("/dashboard", dashboard::show);

        // Deliberately not under a "/notifications" path: many ad-blocker/privacy-extension
        // filter lists block any fetch/XHR whose path contains that word (to suppress web-push
        // permission spam), which silently dropped every request this in-app feature ever made
        // before it reached the server. User-facing text still says "Notifications" everywhere.
        route.get("/alerts", notifications::index);
        route.get("/alerts/recent", notifications::recent);
        route.post("/alerts/{notification}/read", notifications::mark_read);
        route.post("/alerts/read-all", notifications::mark_all_read);
        route.patch("/alerts/preferences", notifications::update_preferences);

        route.get("/teams", teams::index);
        route.get("/teams/create", teams::create);
        route.post("/teams", teams::store);

        route.get("/onboarding", onboarding::show);
        route.post("/onboarding/plan", onboarding::store_plan);
        route.post("/onboarding/complete", onboarding::complete);
        route.get("/onboarding/github/connect", onboarding::connect_github);
        route.get("/github/callback", onboarding::github_callback);

        route
            .prefix("/settings/teams/{team}")
            .middleware(ensure_team_membership)
            .group(|route| {
                route.get("/", teams::edit);
                route.patch("/", teams::update);
                route.delete("/", teams::destroy);
                route.post("/switch", teams::switch);

                route.patch("/members/{user}", team_members::update);
                route.delete("/members/{user}", team_members::destroy);

                route.post("/invitations", team_invitations::store);
                route.delete("/invitations/{team_invitation}", team_invitations::destroy);
            });

        route
            .prefix("/{team}")
            .middleware(ensure_team_membership)
            .group(|route| {
                route.get("/dashboard", dashboard::placeholder);
                route.get("/projects/create", projects::create_page);
                route.post("/projects", projects::store);
            });

        route
            .prefix("/{team}/{project}")
            .middleware(ensure_team_membership)
            .group(|route| {
                route.patch("/", projects::update);
                route.delete("/", projects::destroy);
                route.get("/dashboard", dashboard::project_show);
                route.get("/settings", projects::settings);
                route.get("/coming-soon", coming_soon::show);

                route.get("/assets", assets::index);
                route.post("/assets", assets::store);
                route.patch("/assets/{asset}", assets::update);
                route.delete("/assets/{asset}", assets::destroy);

                route.get("/repositories", repositories::index);
                route.get("/repositories/available", repositories::available);
                route.post("/repositories", repositories::store);
                route.patch("/repositories/{connected_repository}", repositories::update);
                route.delete("/repositories/{connected_repository}", repositories::destroy);
                route.post(
                    "/repositories/{connected_repository}/supply-chain",
                    repositories::scan_supply_chain,
                );
                route.post("/repositories/{connected_repository}/scan", repositories::scan_repo);
                route.post(
                    "/repositories/{connected_repository}/container-scan",
                    repositories::scan_container,
                );
                route.post(
                    "/repositories/{connected_repository}/secret-scan",
                    repositories::scan_secrets,
                );
                route.post("/repositories/{connected_repository}/scan-now", repositories::scan_now);
                route.get("/repositories/{connected_repository}/sbom", repositories::sbom);
                route.post(
                    "/repositories/{connected_repository}/rule-exceptions",
                    rule_exceptions::store,
                );
                route.delete(
                    "/repositories/{connected_repository}/rule-exceptions/{rule_exception}",
                    rule_exceptions::destroy,
                );

                route.get("/issues", issues::index);
                route.get("/issues/{issue}", issues::show);
                route.patch("/issues/{issue}", issues::update);
                route.post("/issues/{issue}/comments", issues::comment);

                route.patch("/findings/{finding}", findings::update);
                route.post("/findings/{finding}/comments", findings::comment);

                route.get("/pr-reviews", pr_reviews::index);
                route.get("/code-scans", code_scans::index);
                route.get("/supply-chain", supply_chain::index);

                route.post("/thresholds", thresholds::store);
                route.delete("/thresholds/{threshold}", thresholds::destroy);
            });

        route
            .prefix("/admin")
            .middleware(ensure_instance_operator)
            .group(|route| {
                route.get("/", admin::show);
                route.patch("/github", admin::update_github);
                route.patch("/gitlab", admin::update_gitlab);
                route.patch("/lipila", admin::update_lipila);
                route.patch("/ai", admin::update_ai_default);
                route.patch("/plans/{plan}", admin::update_plan);
            });
    });

    route.fallback(async || laravel::abort(404));
}
