use laravel::model::create;
use laravel::queue::{Queueable, job};
use serde_json::Value;

use crate::models::{Project, Record};
use crate::support::{
    fingerprint_for, ip_for, issue_service, message_for, rollup_writer, threshold_service, trace_id_for, user_key_for,
};

/// Writes a batch of ingested records for a project, and folds each one into the rollup tables
/// the dashboard reads. Exception records are also grouped into issues, and every record's
/// duration (if any) is checked against the project's performance thresholds. Security/WAF
/// analysis reads from `records` once its own module lands, rather than happening inline here.
#[derive(Queueable)]
pub struct ProcessIngestedRecords {
    pub project: Project,
    pub records: Vec<Value>,
}

#[job(name = "ingest.process_records")]
impl ProcessIngestedRecords {
    async fn handle(self) -> laravel::Result<()> {
        laravel::db::transaction(async |_tx| {
            for payload in &self.records {
                let Some(record_type) = payload.get("t").and_then(Value::as_str) else {
                    continue;
                };

                let record = create!(Record {
                    project: &self.project,
                    r#type: record_type,
                    payload: payload.to_string(),
                    fingerprint: fingerprint_for(record_type, payload),
                    user_key: user_key_for(payload),
                    ip: ip_for(payload),
                    trace_id: trace_id_for(payload),
                    message: message_for(record_type, payload),
                })
                .await?;

                rollup_writer::record(
                    self.project.id,
                    record_type,
                    payload,
                    record.fingerprint.as_deref(),
                    record.created_at,
                )
                .await?;

                if record_type == "exception"
                    && let Some(hash) = &record.fingerprint
                {
                    let title = payload.get("class").and_then(Value::as_str).unwrap_or("Exception");
                    let message = record.message.as_deref().unwrap_or("");

                    issue_service::record_exception(self.project.id, record.id, hash, title, message).await?;
                }

                threshold_service::check(&self.project, record_type, payload).await?;
            }

            Ok(())
        })
        .await
    }
}
