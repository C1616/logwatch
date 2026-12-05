use laravel::cookie::EncryptCookies;
use laravel::foundation::ApplicationBuilder;
use laravel::{Application, inertia, model};

use crate::http::middleware::{HandleInertiaRequests, check_onboarding};
use crate::models::User;
use crate::routes;

pub fn configure() -> ApplicationBuilder {
    Application::configure()
        .with_migrations(laravel::db::migrations!("database/migrations"))
        .with_schema(laravel::db::schema!("database/schema"))
        .with_auth(|auth, _| {
            auth.session::<model::Users<User>>();
        })
        .with_routing(|routing, _| {
            routing
                .web(routes::web::routes)
                .api(routes::api::routes)
                .channels(routes::channels::routes)
                .health("/up");
        })
        .with_middleware(|middleware, _| {
            // nginx terminates TLS and proxies to us over plain HTTP on the same machine, so
            // without this the app thinks every request is HTTP and generates `http://` URLs —
            // which browsers then block as mixed content on an HTTPS page.
            middleware.trust_proxies(["127.0.0.1", "::1"]);

            // The React sidebar/appearance toggles write these cookies directly
            // client-side, so the server must not try to decrypt them.
            middleware.replace(EncryptCookies::except(["appearance", "sidebar_state"]));

            middleware.web(|web| {
                web.append(inertia::middleware(HandleInertiaRequests))
                    .append(check_onboarding);
            });
        })
}

pub fn create() -> Application {
    configure().create()
}
