use laravel::model::{BelongsTo, Changes, Draft, Hooks, model};
use laravel::str::{self, Str};
use laravel::time::Timestamp;

use crate::models::Team;

#[model(hooks, route_key = "slug")]
pub struct Project {
    pub id: i64,
    pub team_id: i64,
    pub name: String,
    pub slug: String,
    pub url: Option<String>,
    pub api_token: String,
    #[default]
    pub uptime_check_interval: i32,
    #[default]
    pub retention_days: i32,
    pub last_uptime_check_at: Option<Timestamp>,
    pub last_uptime_status: Option<String>,
    /// A loose JSON settings bag, same role as the original app's `settings` column —
    /// `onboarding_plan` today, `cloudflare`/`ai`/`continuous_monitoring` once those
    /// modules land. Stored as text and parsed on demand rather than a typed column,
    /// since callers only ever need one key out of it at a time.
    pub settings: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub team: BelongsTo<Team>,
}

impl Project {
    pub fn settings_value(&self) -> serde_json::Value {
        self.settings.as_deref().and_then(|value| serde_json::from_str(value).ok()).unwrap_or_else(|| serde_json::json!({}))
    }

    async fn unique_slug(name: &str, exclude_id: Option<i64>) -> laravel::Result<String> {
        let base = name.slug();
        let pattern = format!("{base}-%");

        let mut query =
            Project::query().filter(Project::slug.eq(&base) | Project::slug.like(&pattern));

        if let Some(id) = exclude_id {
            query = query.filter(Project::id.ne(id));
        }

        let existing: Vec<String> = query.pluck(Project::slug).await?;

        if existing.is_empty() {
            return Ok(base);
        }

        let max_suffix = existing
            .iter()
            .filter_map(|slug| {
                if slug == &base {
                    Some(0)
                } else {
                    slug.strip_prefix(&format!("{base}-"))?.parse::<u32>().ok()
                }
            })
            .max()
            .unwrap_or(0);

        Ok(format!("{base}-{}", max_suffix + 1))
    }
}

impl Hooks for Project {
    async fn creating(project: &mut Draft<Self>) -> laravel::Result<()> {
        let needs_slug = project.get(Project::slug).is_none_or(|slug| slug.is_empty());

        if needs_slug {
            if let Some(name) = project.get(Project::name) {
                let slug = Self::unique_slug(&name, None).await?;
                project.set(Project::slug, slug);
            }
        }

        let needs_token = project.get(Project::api_token).is_none_or(|token| token.is_empty());

        if needs_token {
            project.set(Project::api_token, str::random(32));
        }

        Ok(())
    }

    async fn updating(&mut self, changes: &Changes<Self>) -> laravel::Result<()> {
        if changes.has(Project::name) {
            self.slug = Self::unique_slug(&self.name, Some(self.id)).await?;
        }

        Ok(())
    }
}
