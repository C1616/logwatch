mod github_debug;
mod inspire;
mod password_reset;
mod prune_records;
mod remind_expiring_exceptions;
mod run_scheduled_scans;
mod super_admin;
mod trigger_scan;

use laravel::schedule::{self, Schedule};

#[schedule::tasks]
fn schedule(schedule: &mut Schedule) {
    schedule.command("inspire").hourly();
    schedule.command("records:prune").daily();
    schedule.command("findings:expiring-exceptions").daily();
    schedule.command("findings:run-scheduled-scans").daily();
}
