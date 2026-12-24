//! The README's Sonar badges must name the project the CI scan publishes (krizaka-internal#7056).

use std::error::Error;
use std::fs;
use std::path::Path;

fn read(name: &str) -> std::io::Result<String> {
    fs::read_to_string(Path::new(env!("CARGO_MANIFEST_DIR")).join(name))
}

/// The `sonar.projectKey` of a `sonar-project.properties` text.
fn scanned_project_key(properties: &str) -> Option<&str> {
    properties
        .lines()
        .find_map(|line| line.strip_prefix("sonar.projectKey="))
        .map(str::trim)
}

/// Every value of a `project=` or `id=` query parameter found in a Sonar URL of the README.
fn badge_keys(readme: &str) -> Vec<&str> {
    readme
        .split("sonarcloud.io/")
        .skip(1)
        .filter_map(|rest| {
            let query = rest.split(')').next()?;
            query.split(['?', '&']).find_map(|pair| {
                pair.strip_prefix("project=")
                    .or_else(|| pair.strip_prefix("id="))
            })
        })
        .collect()
}

#[test]
fn readme_sonar_badges_use_the_scanned_project_key() -> Result<(), Box<dyn Error>> {
    let properties = read("sonar-project.properties")?;
    let key = scanned_project_key(&properties).ok_or("sonar.projectKey is not set")?;
    let readme = read("README.md")?;
    let keys = badge_keys(&readme);
    assert!(!keys.is_empty(), "the README has Sonar badges");
    for found in keys {
        assert_eq!(found, key, "a README Sonar URL names another project");
    }
    Ok(())
}
