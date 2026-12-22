//! The README's Sonar badges must name the project the CI scan publishes (krizaka-internal#7056).

use std::fs;

fn read(name: &str) -> String {
    let path = std::path::Path::new(env!("CARGO_MANIFEST_DIR")).join(name);
    fs::read_to_string(path).expect("repository file is readable")
}

fn scanned_project_key() -> String {
    read("sonar-project.properties")
        .lines()
        .find_map(|line| line.strip_prefix("sonar.projectKey="))
        .expect("sonar.projectKey is set")
        .trim()
        .to_owned()
}

/// Every value of a `project=` or `id=` query parameter found in a Sonar URL of the README.
fn badge_keys(readme: &str) -> Vec<String> {
    readme
        .split("sonarcloud.io/")
        .skip(1)
        .filter_map(|rest| {
            let query = rest.split(')').next()?;
            query
                .split(['?', '&'])
                .find_map(|pair| {
                    pair.strip_prefix("project=")
                        .or_else(|| pair.strip_prefix("id="))
                })
                .map(str::to_owned)
        })
        .collect()
}

#[test]
fn readme_sonar_badges_use_the_scanned_project_key() {
    let key = scanned_project_key();
    let keys = badge_keys(&read("README.md"));
    assert!(!keys.is_empty(), "the README has Sonar badges");
    for found in keys {
        assert_eq!(found, key, "a README Sonar URL names another project");
    }
}
