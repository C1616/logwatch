use laravel::console::{Console, command};

use crate::support::github_app_client;

/// Diagnostic: list the repositories a GitHub App installation can see, printing the raw result
/// or error so a broken installation can be told apart from one that genuinely has zero repos.
#[command("github:debug")]
async fn github_debug(
    /// The installation id saved on a project (`project.settings.github.installation_id`).
    installation_id: String,
    console: &mut Console,
) -> laravel::Result<u8> {
    match github_app_client::installation_repositories(&installation_id).await {
        Ok(repositories) => {
            console.info(format!(
                "{} repositories visible to installation {installation_id}:",
                repositories.len()
            ));
            for repository in repositories {
                console.info(format!("  - {} ({})", repository.full_name, repository.id));
            }
        }
        Err(error) => {
            console.error(format!(
                "Error listing repositories for installation {installation_id}: {error}"
            ));
        }
    }

    Ok(0)
}
