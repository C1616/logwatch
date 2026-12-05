use laravel::model::{BelongsToMany, Changes, Draft, HasMany, Hooks, model};
use laravel::str::Str;
use laravel::time::Timestamp;

use crate::models::{Membership, Project, TeamInvitation, User};

#[model(hooks, route_key = "slug")]
pub struct Team {
    pub id: i64,
    pub name: String,
    pub slug: String,
    #[default]
    pub is_personal: bool,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,
    pub deleted_at: Option<Timestamp>,

    #[belongs_to_many]
    pub members: BelongsToMany<User, Membership>,
    #[has_many]
    pub projects: HasMany<Project>,
    #[has_many]
    pub invitations: HasMany<TeamInvitation>,
}

impl Team {
    pub fn is_deleted(&self) -> bool {
        self.deleted_at.is_some()
    }

    /// Slugify `name`, suffixing `-N` on a collision. Checks every team
    /// regardless of `deleted_at`, matching the original app's intent that a
    /// soft-deleted team's slug stays reserved.
    async fn unique_slug(name: &str, exclude_id: Option<i64>) -> laravel::Result<String> {
        let base = name.slug();
        let pattern = format!("{base}-%");

        let mut query = Team::query().filter(Team::slug.eq(&base) | Team::slug.like(&pattern));

        if let Some(id) = exclude_id {
            query = query.filter(Team::id.ne(id));
        }

        let existing: Vec<String> = query.pluck(Team::slug).await?;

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

impl Hooks for Team {
    async fn creating(team: &mut Draft<Self>) -> laravel::Result<()> {
        let needs_slug = team.get(Team::slug).is_none_or(|slug| slug.is_empty());

        if needs_slug {
            if let Some(name) = team.get(Team::name) {
                let slug = Self::unique_slug(&name, None).await?;
                team.set(Team::slug, slug);
            }
        }

        Ok(())
    }

    async fn updating(&mut self, changes: &Changes<Self>) -> laravel::Result<()> {
        if changes.has(Team::name) {
            self.slug = Self::unique_slug(&self.name, Some(self.id)).await?;
        }

        Ok(())
    }
}
