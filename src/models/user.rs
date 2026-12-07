use laravel::auth::{Authenticatable, RememberToken};
use laravel::hash::PasswordHash;
use laravel::model::{BelongsTo, BelongsToMany, Faker, IntoCreate, create, factory, model, update};
use laravel::time::Timestamp;

use crate::models::{Membership, Team, TeamRole};

#[model]
#[derive(Authenticatable)]
pub struct User {
    pub id: i64,
    pub name: String,
    pub email: String,
    pub email_verified_at: Option<Timestamp>,
    #[serde(skip)]
    pub password: PasswordHash,
    #[serde(skip)]
    pub remember_token: Option<RememberToken>,
    pub current_team_id: Option<i64>,
    pub onboarded_at: Option<Timestamp>,
    #[default]
    pub is_super_admin: bool,
    pub notification_preferences: Option<String>,
    pub created_at: Timestamp,
    pub updated_at: Timestamp,

    #[belongs_to]
    pub current_team: BelongsTo<Option<Team>>,
    #[belongs_to_many]
    pub teams: BelongsToMany<Team, Membership>,
}

impl User {
    pub fn is_instance_operator(&self) -> bool {
        self.is_super_admin
    }

    pub fn is_current_team(&self, team: &Team) -> bool {
        self.current_team_id == Some(team.id)
    }

    pub async fn belongs_to_team(&self, team: &Team) -> laravel::Result<bool> {
        Ok(self.teams().joined().find(team.id).await?.is_some())
    }

    pub async fn team_role(&self, team: &Team) -> laravel::Result<Option<TeamRole>> {
        Ok(self.teams().joined().find(team.id).await?.map(|team| team.join.role))
    }

    /// Raw JSON preferences (see `notification_service::NotificationPreferences` for the parsed,
    /// defaulted shape) — kept as a loose `Value` here, same pattern as `Project::settings_value`,
    /// so this model doesn't need to know about notification-specific types.
    pub fn notification_preferences_value(&self) -> serde_json::Value {
        self.notification_preferences
            .as_deref()
            .and_then(|value| serde_json::from_str(value).ok())
            .unwrap_or_else(|| serde_json::json!({}))
    }

    pub async fn personal_team(&self) -> laravel::Result<Option<Team>> {
        Ok(self
            .teams()
            .joined()
            .get()
            .await?
            .into_iter()
            .find(|team| team.is_personal)
            .map(|joined| joined.model))
    }

    /// Switches the user's current team if they belong to it. Returns
    /// `false` without writing anything if they don't.
    pub async fn switch_team(&mut self, team: &Team) -> laravel::Result<bool> {
        if !self.belongs_to_team(team).await? {
            return Ok(false);
        }

        update!(self {
            current_team_id: Some(team.id)
        })
        .await?;

        Ok(true)
    }
}

#[factory(User)]
pub struct UserFactory;

impl UserFactory {
    fn definition(fake: &mut Faker) -> impl IntoCreate<User> {
        create!(User {
            name: fake.name(),
            email: fake.unique().email(),
            email_verified_at: laravel::now(),
            password: "password",
        })
    }

    pub fn unverified(self) -> Self {
        self.state(|user, _| user.email_verified_at(None::<Timestamp>))
    }
}
