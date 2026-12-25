//! Every public example of the kit is about « acme », a reserved name: rust.krizaka.com prints the doc comments and the
//! sources, so neither they nor the README name a Krizaka product (krizaka-internal#8128).

mod common;

use std::path::Path;

use krizaka_rust::deep_link::{route, LinkRules};

const PRODUCTS: [&str; 4] = ["verikora", "folioviv", "sovkora", "kridoc"];

fn names_a_product(line: &str) -> bool {
    let line = line.to_lowercase();
    PRODUCTS.iter().any(|product| line.contains(product))
}

fn assert_none_named(found: &[String]) {
    assert!(
        found.is_empty(),
        "product names left:\n{}",
        found.join("\n")
    );
}

#[test]
fn no_source_names_a_product() {
    let build = Path::new(env!("CARGO_MANIFEST_DIR"))
        .join("plugin")
        .join("build.rs");
    let found: Vec<String> = common::crate_sources()
        .iter()
        .chain([&build])
        .flat_map(|file| common::refused_lines(file, names_a_product))
        .collect();
    assert_none_named(&found);
}

#[test]
fn the_readme_names_no_product() {
    let readme = Path::new(env!("CARGO_MANIFEST_DIR")).join("README.md");
    assert_none_named(&common::refused_lines(&readme, names_a_product));
}

#[test]
fn the_neutral_deep_link_is_routed() {
    let rules = LinkRules {
        scheme: "acme".into(),
        hosts: vec!["www.acme.example".into()],
        prefixes: vec!["/app".into()],
    };
    for link in [
        "acme://app/bibliotheque/bail?tags=2026",
        "https://www.acme.example/app/bibliotheque/bail?tags=2026",
    ] {
        assert_eq!(
            route(&rules, link),
            Ok("/app/bibliotheque/bail?tags=2026".to_string()),
            "{link}"
        );
    }
}
