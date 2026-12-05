mod github_debug;
mod inspire;
mod password_reset;
mod prune_records;
mod super_admin;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule.command("records:prune").daily();
}
