//! The lockfile keeps off the advisories that have a way out (krizaka-internal#7955): `glib` at 0.20.0 or above
//! (RUSTSEC-2024-0429), no `chrono` (RUSTSEC-2026-0543), no `proc-macro-error` (RUSTSEC-2024-0370).
//! The zbus family (RUSTSEC-2026-0370/0371/0372) is not here: it waits for `keyring` and is recorded in `deny.toml`.

use std::fs;

const LOCKFILE: &str = concat!(env!("CARGO_MANIFEST_DIR"), "/Cargo.lock");

/// Every `(name, version)` pair of the lockfile's `[[package]]` tables.
fn locked_packages() -> Vec<(String, String)> {
    let text = fs::read_to_string(LOCKFILE).unwrap_or_default();
    let mut packages = Vec::new();
    let mut name: Option<String> = None;
    for line in text.lines() {
        if let Some(value) = line.strip_prefix("name = ") {
            name = Some(value.trim_matches('"').to_string());
        } else if let (Some(value), Some(current)) = (line.strip_prefix("version = "), name.take())
        {
            packages.push((current, value.trim_matches('"').to_string()));
        }
    }
    packages
}

fn minor(version: &str) -> u64 {
    version
        .split('.')
        .nth(1)
        .and_then(|m| m.parse().ok())
        .unwrap_or(0)
}

#[test]
fn glib_is_patched_for_the_variant_str_iter_unsoundness() {
    let packages = locked_packages();
    assert!(!packages.is_empty(), "Cargo.lock is unreadable");
    for (name, version) in packages {
        if name == "glib" {
            assert!(
                minor(&version) >= 20,
                "glib {version} is below 0.20.0 (RUSTSEC-2024-0429)"
            );
        }
    }
}

#[test]
fn unmaintained_crates_with_a_way_out_stay_out_of_the_lockfile() {
    let names: Vec<String> = locked_packages()
        .into_iter()
        .map(|(name, _)| name)
        .collect();
    for gone in ["chrono", "proc-macro-error"] {
        assert!(
            !names.iter().any(|n| n == gone),
            "{gone} is back in Cargo.lock"
        );
    }
}
