//! Every public example of the kit is about « acme », a reserved name: rust.krizaka.com prints the doc comments and the
//! sources, so neither they nor the README name a Krizaka product (krizaka-internal#8128).

use std::fs;
use std::path::{Path, PathBuf};

use krizaka_rust::deep_link::{route, LinkRules};

const PRODUCTS: [&str; 4] = ["verikora", "folioviv", "sovkora", "kridoc"];

fn rust_files(dir: &Path, found: &mut Vec<PathBuf>) {
    let Ok(entries) = fs::read_dir(dir) else {
        return;
    };
    for entry in entries.flatten() {
        let path = entry.path();
        if path.is_dir() {
            rust_files(&path, found);
        } else if path.extension().is_some_and(|e| e == "rs") {
            found.push(path);
        }
    }
}

/// `file:line: text` for each line of `text` that names a product, whatever its case.
fn lines_naming_a_product(file: &str, text: &str) -> Vec<String> {
    text.lines()
        .enumerate()
        .filter(|(_, line)| {
            let line = line.to_lowercase();
            PRODUCTS.iter().any(|product| line.contains(product))
        })
        .map(|(number, line)| format!("{file}:{}: {}", number + 1, line.trim()))
        .collect()
}

#[test]
fn no_source_names_a_product() {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let mut files = vec![root.join("plugin").join("build.rs")];
    rust_files(&root.join("src"), &mut files);
    rust_files(&root.join("plugin").join("src"), &mut files);
    assert!(files.len() > 10, "the scan found no sources");
    let mut found = Vec::new();
    for file in files {
        let text = fs::read_to_string(&file).unwrap_or_default();
        let shown = file.strip_prefix(root).unwrap_or(&file);
        found.extend(lines_naming_a_product(&shown.display().to_string(), &text));
    }
    assert!(
        found.is_empty(),
        "product names left:\n{}",
        found.join("\n")
    );
}

#[test]
fn the_readme_names_no_product() {
    let readme = Path::new(env!("CARGO_MANIFEST_DIR")).join("README.md");
    let text = fs::read_to_string(readme).unwrap_or_default();
    assert!(!text.is_empty(), "the README was not read");
    let found = lines_naming_a_product("README.md", &text);
    assert!(
        found.is_empty(),
        "product names left:\n{}",
        found.join("\n")
    );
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
