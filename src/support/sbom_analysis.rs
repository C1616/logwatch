//! Reads what Syft's CycloneDX SBOM already encodes — the real dependency graph (so "direct vs
//! transitive" and "who depends on this vulnerable package" come from the SBOM itself, not a
//! hand-rolled lockfile walk) and each component's license — plus a plain diff between two SBOMs
//! for "what changed since the last scan."

use std::collections::{HashMap, HashSet};

use serde::Deserialize;

#[derive(Deserialize)]
struct Bom {
    metadata: Option<BomMetadata>,
    #[serde(default)]
    components: Vec<BomComponent>,
    #[serde(default)]
    dependencies: Vec<BomDependency>,
}

#[derive(Deserialize)]
struct BomMetadata {
    component: Option<BomComponentRef>,
}

#[derive(Deserialize)]
struct BomComponentRef {
    #[serde(rename = "bom-ref")]
    bom_ref: Option<String>,
}

#[derive(Deserialize)]
struct BomComponent {
    #[serde(rename = "bom-ref")]
    bom_ref: Option<String>,
    name: Option<String>,
    version: Option<String>,
    #[serde(default)]
    licenses: Vec<BomLicenseEntry>,
}

#[derive(Deserialize)]
struct BomLicenseEntry {
    license: Option<BomLicense>,
}

#[derive(Deserialize)]
struct BomLicense {
    id: Option<String>,
    name: Option<String>,
}

#[derive(Deserialize)]
struct BomDependency {
    #[serde(rename = "ref")]
    reference: String,
    #[serde(default, rename = "dependsOn")]
    depends_on: Vec<String>,
}

pub struct DependencyGraph {
    /// Package names the repository depends on directly (the SBOM root's own `dependsOn` list).
    pub direct: HashSet<String>,
    /// Package name -> the package names that depend on it directly, from the SBOM's own graph.
    pub dependents: HashMap<String, Vec<String>>,
}

pub struct LicenseInfo {
    pub package: String,
    pub license: String,
    pub restrictive: bool,
}

/// Copyleft/restrictive license families worth flagging for review — not a judgment that using
/// them is prohibited, just that their obligations (source disclosure, same-license redistribution)
/// are stricter than a typical permissive license and worth a deliberate decision.
fn is_restrictive(license: &str) -> bool {
    let upper = license.to_uppercase();
    upper.contains("GPL") || upper.contains("SSPL") || upper.contains("CC-BY-SA") || upper.contains("OSL-")
}

/// The repository's dependency graph, read directly from Syft's SBOM rather than re-parsing
/// lockfiles — the SBOM already has the true parent/child edges.
pub fn parse_dependency_graph(sbom_json: &str) -> Option<DependencyGraph> {
    let bom: Bom = serde_json::from_str(sbom_json).ok()?;

    let root_ref = bom
        .metadata
        .and_then(|metadata| metadata.component)
        .and_then(|component| component.bom_ref);

    let names_by_ref: HashMap<String, String> = bom
        .components
        .iter()
        .filter_map(|component| Some((component.bom_ref.clone()?, component.name.clone()?)))
        .collect();

    let direct_refs: HashSet<String> = root_ref
        .as_ref()
        .and_then(|root_ref| {
            bom.dependencies
                .iter()
                .find(|dependency| &dependency.reference == root_ref)
        })
        .map(|dependency| dependency.depends_on.iter().cloned().collect())
        .unwrap_or_default();

    let direct: HashSet<String> = direct_refs
        .iter()
        .filter_map(|reference| names_by_ref.get(reference).cloned())
        .collect();

    let mut dependents: HashMap<String, Vec<String>> = HashMap::new();
    for dependency in &bom.dependencies {
        let Some(parent_name) = names_by_ref.get(&dependency.reference) else {
            continue;
        };

        for child_ref in &dependency.depends_on {
            let Some(child_name) = names_by_ref.get(child_ref) else {
                continue;
            };
            dependents
                .entry(child_name.clone())
                .or_default()
                .push(parent_name.clone());
        }
    }

    Some(DependencyGraph { direct, dependents })
}

/// Every component's license the SBOM recorded, flagged for restrictive/copyleft terms.
pub fn parse_licenses(sbom_json: &str) -> Vec<LicenseInfo> {
    let Ok(bom) = serde_json::from_str::<Bom>(sbom_json) else {
        return Vec::new();
    };

    bom.components
        .into_iter()
        .filter_map(|component| {
            let name = component.name?;
            let license = component.licenses.into_iter().find_map(|entry| {
                let license = entry.license?;
                license.id.or(license.name)
            })?;

            let restrictive = is_restrictive(&license);
            Some(LicenseInfo {
                package: name,
                license,
                restrictive,
            })
        })
        .collect()
}

pub struct SbomDiff {
    pub added: Vec<String>,
    pub removed: Vec<String>,
    pub updated: Vec<String>,
}

/// What changed between the previous scan's SBOM and this one, by package name and version —
/// added, removed, and version-bumped components.
pub fn diff_sboms(previous_json: &str, current_json: &str) -> Option<SbomDiff> {
    let previous: Bom = serde_json::from_str(previous_json).ok()?;
    let current: Bom = serde_json::from_str(current_json).ok()?;

    let previous_versions: HashMap<String, String> = previous
        .components
        .iter()
        .filter_map(|component| Some((component.name.clone()?, component.version.clone().unwrap_or_default())))
        .collect();
    let current_versions: HashMap<String, String> = current
        .components
        .iter()
        .filter_map(|component| Some((component.name.clone()?, component.version.clone().unwrap_or_default())))
        .collect();

    let mut added = Vec::new();
    let mut updated = Vec::new();

    for (name, version) in &current_versions {
        match previous_versions.get(name) {
            None => added.push(format!("{name}@{version}")),
            Some(previous_version) if previous_version != version => {
                updated.push(format!("{name}: {previous_version} → {version}"))
            }
            _ => {}
        }
    }

    let removed: Vec<String> = previous_versions
        .keys()
        .filter(|name| !current_versions.contains_key(*name))
        .cloned()
        .collect();

    Some(SbomDiff {
        added,
        removed,
        updated,
    })
}
