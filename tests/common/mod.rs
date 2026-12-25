//! What the tests that scan the sources of the two crates share.

use std::fs;
use std::path::{Path, PathBuf};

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

/// The Rust sources of the root crate and of the plugin, unit tests included.
pub fn crate_sources() -> Vec<PathBuf> {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let mut files = Vec::new();
    rust_files(&root.join("src"), &mut files);
    rust_files(&root.join("plugin").join("src"), &mut files);
    assert!(files.len() > 10, "the scan found no sources");
    files
}

/// `file:line: text` for each line of `file` the scan refuses.
pub fn refused_lines(file: &Path, refused: impl Fn(&str) -> bool) -> Vec<String> {
    let root = Path::new(env!("CARGO_MANIFEST_DIR"));
    let text = fs::read_to_string(file).unwrap_or_default();
    assert!(!text.is_empty(), "{} was not read", file.display());
    let shown = file.strip_prefix(root).unwrap_or(file).display();
    text.lines()
        .enumerate()
        .filter(|(_, line)| refused(line))
        .map(|(number, line)| format!("{shown}:{}: {}", number + 1, line.trim()))
        .collect()
}
