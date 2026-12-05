use laravel::prelude::*;
use serde_json::json;

use crate::http::handlers::{ingest, webhooks};

pub fn routes(route: &mut Router) {
    route.get("/version", async || Json(json!({ "laravel": laravel::VERSION })));

    route.post("/ingest", ingest::store);
    route.post("/records", ingest::store);

    route.post("/webhooks/github", webhooks::github);
}
