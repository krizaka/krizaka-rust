//! No function of this workspace answers `Result<_, String>`: an error is a type a caller can match (krizaka-internal#2959).
//! The scan reads the sources of the root crate and of the plugin, tests included.

mod common;

/// True when the line spells a result whose error is a bare `String` (`Result<T, String>`, `type Err = String`).
fn is_string_error(line: &str) -> bool {
    let code = line.split("//").next().unwrap_or_default();
    let in_result = code
        .match_indices("Result<")
        .any(|(at, _)| code[at..].contains(", String>") || code[at..].contains(",String>"));
    in_result || code.contains("type Err = String")
}

#[test]
fn the_scan_knows_what_it_looks_for() {
    assert!(is_string_error("fn a() -> Result<(), String> {"));
    assert!(is_string_error("type R = Result<Vec<u8>, String>;"));
    assert!(is_string_error("    type Err = String;"));
    assert!(!is_string_error("fn a() -> Result<String, Failure> {"));
    assert!(!is_string_error("fn a() -> Result<(), SecretError> {"));
    assert!(!is_string_error("// Result<(), String> was the old shape"));
}

#[test]
fn no_signature_answers_a_string_error() {
    let found: Vec<String> = common::crate_sources()
        .iter()
        .flat_map(|file| common::refused_lines(file, is_string_error))
        .collect();
    assert!(
        found.is_empty(),
        "string errors left:\n{}",
        found.join("\n")
    );
}
