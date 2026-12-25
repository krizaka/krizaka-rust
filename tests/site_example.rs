//! The example of the home of rust.krizaka.com, run as the page shows it: `site/scripts/gen-crates.mjs` copies the lines between
//! the two marks onto the page, so the page never shows code that does not compile or does not hold (krizaka-internal#8129).

use std::fs;
use std::path::Path;

use krizaka_rust::scope::{ScopeError, ScopeStore};

#[test]
#[rustfmt::skip] // the page shows these lines as they are written here
fn the_example_of_the_site_holds() -> Result<(), Box<dyn std::error::Error>> {
    let folder = tempfile::tempdir()?;
    let documents = folder.path().join("Documents");
    fs::create_dir_all(documents.join("clients"))?;
    fs::create_dir(folder.path().join(".ssh"))?;
    fs::write(documents.join("clients/a.pdf"), b"%PDF")?;
    fs::write(folder.path().join(".ssh/id_ed25519"), b"made up")?;

    // <page>
    let mut scope = ScopeStore::default();
    let root = scope.grant(&documents)?;          // a folder the user granted
    assert!(scope.resolve(&root.join("clients/a.pdf")).is_ok());
    // outside the folder: refused, never read
    let escape = root.join("clients/../../.ssh/id_ed25519");
    assert!(matches!(scope.resolve(&escape), Err(ScopeError::OutsideScope(_))));
    assert!(matches!(scope.resolve(Path::new("/etc/hosts")), Err(ScopeError::OutsideScope(_))));
    // </page>
    Ok(())
}
