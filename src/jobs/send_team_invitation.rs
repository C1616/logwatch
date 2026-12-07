use laravel::mail::{self, Message};
use laravel::queue::{Queueable, job};

#[derive(Queueable)]
pub struct SendTeamInvitation {
    pub email: String,
    pub team_name: String,
    pub role_label: String,
    pub code: String,
}

#[job(name = "team_invitations.send")]
impl SendTeamInvitation {
    async fn handle(self) -> laravel::Result<()> {
        let accept_url = format!("{}/invitations/{}/accept", laravel::config().app.url, self.code);

        mail::to(&self.email)
            .send(
                Message::new()
                    .subject(format!("You've been invited to join {}", self.team_name))
                    .text(format!(
                        "You've been invited to join {} as {}.\n\nAccept the invitation:\n{}",
                        self.team_name, self.role_label, accept_url
                    )),
            )
            .await?;

        Ok(())
    }
}
