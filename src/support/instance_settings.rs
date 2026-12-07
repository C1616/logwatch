use laravel::model::{create, update};
use serde::Serialize;
use serde::de::DeserializeOwned;

use crate::models::InstanceSetting;

/// Reads a JSON-encoded instance setting by key, as `App\Services\InstanceSettings::get()`
/// does, except the key is just the literal string stored in the `key` column (there is no
/// actual nested-array traversal, PHP's "dot notation" here is only a naming convention).
pub async fn get_setting<T: DeserializeOwned + Default>(key: &str) -> laravel::Result<T> {
    let row = InstanceSetting::query()
        .filter(InstanceSetting::key.eq(key))
        .first()
        .await?;

    Ok(row
        .and_then(|row| row.value)
        .and_then(|value| serde_json::from_str(&value).ok())
        .unwrap_or_default())
}

/// Persists a value as JSON under `key`, creating the row if it doesn't exist yet.
pub async fn set_setting<T: Serialize>(key: &str, value: &T) -> laravel::Result<()> {
    let encoded = serde_json::to_string(value).expect("instance setting is plain, serializable data");
    let existing = InstanceSetting::query()
        .filter(InstanceSetting::key.eq(key))
        .first()
        .await?;

    match existing {
        Some(mut row) => {
            update!(row { value: Some(encoded) }).await?;
        }
        None => {
            create!(InstanceSetting {
                key,
                value: Some(encoded)
            })
            .await?;
        }
    }

    Ok(())
}

/// Encrypts a freshly-submitted secret, or keeps the previously-stored ciphertext when the
/// field was left blank (the frontend never receives secrets back, so a blank submission means
/// "no change").
pub fn encrypted_or_existing(submitted: Option<&str>, existing: Option<String>) -> laravel::Result<Option<String>> {
    match submitted {
        Some(value) if !value.is_empty() => Ok(Some(laravel::crypt::encrypt_string(value)?)),
        _ => Ok(existing),
    }
}
