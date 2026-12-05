use laravel::inertia::{self, Page, props};
use laravel::prelude::*;

use crate::models::Team;

#[laravel::query]
pub struct ComingSoonQuery {
    feature: Option<String>,
}

pub async fn show(_team: Team, Query(query): Query<ComingSoonQuery>) -> Page {
    inertia::render(
        "coming-soon",
        props! {
            feature => query.feature.unwrap_or_else(|| "This feature".to_string()),
        },
    )
}
