# krizaka-rust

[![Quality Gate](https://sonarcloud.io/api/project_badges/measure?project=krizaka_krizaka-desktop&metric=alert_status)](https://sonarcloud.io/summary/new_code?id=krizaka_krizaka-desktop) [![Security Rating](https://sonarcloud.io/api/project_badges/measure?project=krizaka_krizaka-desktop&metric=security_rating)](https://sonarcloud.io/summary/new_code?id=krizaka_krizaka-desktop) [![Reliability Rating](https://sonarcloud.io/api/project_badges/measure?project=krizaka_krizaka-desktop&metric=reliability_rating)](https://sonarcloud.io/summary/new_code?id=krizaka_krizaka-desktop) [![Maintainability Rating](https://sonarcloud.io/api/project_badges/measure?project=krizaka_krizaka-desktop&metric=sqale_rating)](https://sonarcloud.io/summary/new_code?id=krizaka_krizaka-desktop)

What every Krizaka **macOS app** (Tauri 2) shares, written once. Decision:
[ADR-005](https://github.com/krizaka/.github/blob/main/docs/adr/ADR-005-tauri-app-kit.md).

The site, <https://rust.krizaka.com>: a home in French (`/fr/`) and in English (`/en/`), and the API reference `cargo doc` writes
(`/krizaka_rust/`, `/tauri_plugin_krizaka/`), published together from a green `main`. The home is a small Next static export in `site/`, drawn
with `@krizaka/ui`; its words are `site/messages/{fr,en}.json`. The versions, the licence and the Rust version are read from the two `Cargo.toml`,
and its example is the body of a test (`tests/site_example.rs`): `site/scripts/gen-crates.mjs` stops the build when one is missing. The rustdoc
pages keep their default theme and carry a header (`site/rustdoc-header.html`) that links back to rust.krizaka.com and krizaka.com.

```bash
cd site && npm ci --ignore-scripts
npm run dev                                       # the home on http://localhost:3000/fr/
npm run lint && npm test                          # types, messages, what is read from the crates
npm run build                                     # out/
(cd .. && RUSTDOCFLAGS="-D warnings --html-before-content site/rustdoc-header.html" cargo doc --workspace --no-deps)
npm run reference                                 # the API reference beside the pages
npm run test:built                                # the built site in a browser (npx playwright install chromium, once)
```

The architecture of the repository (the crate, the plugin and the site, current and target) is a model in [`docs/architecture/`](docs/architecture/README.md), checked against `main`.

Two crates in this repository:

- **`krizaka-rust`** (the root): the rules, in pure Rust with no dependency on Tauri, so they are tested without a window.
- **`tauri-plugin-krizaka`** (`plugin/`): the Tauri glue that applies them in an app — one `.plugin(...)` line. Its page side,
  typed, is [`@krizaka/app-desktop`](https://ui.krizaka.com/packages/app-desktop) on npm.

| Module (`krizaka-rust`) | What it does |
| :-- | :-- |
| `scope` | Folder grants, stored as canonical paths. A path is readable only inside a folder the user granted: `..` and symlinks that leave a grant are refused, and the home folder, `/`, `/Users`, `/Volumes`, the system folders, `~/.ssh`, `~/.aws`, `~/Library`… can never be granted. A path the scope let through is a `ScopedPath`, which only the scope makes; `ScopedPath::open` opens it once, without following a link, and refuses a file that is no longer the one resolved |
| `files` | Listing (folders first, hidden and partial files skipped, links never followed) and previewing (text, image, PDF) inside a grant, cut by the `Limits` of each call (entries, text, image, PDF, send: the app passes them, the kit has a default and a ceiling for each; a listing is sorted, then cut); one table gives the kind and the MIME of a file: both take a `ScopedPath`, never a bare path; a preview reads its metadata and content from one descriptor |
| `access` | The one gate: a granted folder's file, or a file the OS reported as dropped on the window this session (one file, never its neighbours) |
| `nav_guard` | A window stays on the app's own places (its local page `tauri://localhost`, a hosted app's HTTPS origin); a web link elsewhere opens in the browser; `file:`, `javascript:`, `data:`, other schemes, look-alike hosts are refused |
| `deep_link` | `acme://app/x?y` and the product's own web links become a route inside the app (`/app/x?y`), or are refused: other hosts, `//host`, `..`, credentials, routes outside the product's prefixes |
| `menu` | The native menu bar the page describes in its own words: ids, labels and accelerators checked; the standard shortcuts (⌘Q, ⌘C, ⌘V…) reserved for macOS |
| `secrets` | Small secrets (the session token): key and value rules every store follows, an in-memory store for tests |
| `settings` | Small JSON files read leniently (a damaged file reads as the default) and written atomically |
| `update` | The update channel, `stable` or `beta`, and the HTTPS feed that names it. The kit installs nothing (the app registers Tauri's updater); it refuses to start when a feed or `plugins.updater` comes without a `pubkey` |

| The plugin brings | Page side (`@krizaka/app-desktop`) |
| :-- | :-- |
| Folder commands (grant with the native picker, list, revoke, read, watch); `krizaka://dropped`, `krizaka://dragging`, `krizaka://folder-changed` | `createFolders` |
| The macOS Keychain (service = the bundle id, account = the key) | `keychainStorage`, the `KeyValueStorage` of `@krizaka/app-client` |
| The menu bar built from the page's spec; `krizaka://menu` | `setNativeMenu` |
| `RunEvent::Opened` → `krizaka://open` with the route; the links that opened the app kept for `take_links` | `followLinks` |
| The navigation guard on every webview | — |
| The update channel, stored on the Mac | `createUpdates` |

```toml
[dependencies]
tauri-plugin-krizaka = { git = "https://github.com/krizaka/krizaka-rust", tag = "v0.4.0" }
```

```rust
use std::io::Read;
use tauri_plugin_krizaka::{CommandError, KitExt};

#[tauri::command]
fn read_document(app: tauri::AppHandle, path: String) -> Result<Vec<u8>, CommandError> {
    let file = app.kit().resolve(std::path::Path::new(&path))?; // the one gate every read goes through
    let mut bytes = Vec::new();
    file.open()? // one descriptor, still the file resolved
        .read_to_end(&mut bytes)
        .map_err(tauri_plugin_krizaka::kit::files::FilesError::from)?;
    Ok(bytes)
}

tauri::Builder::default()
    .plugin(tauri_plugin_krizaka::dialog::init())                   // the folder picker, re-exported by the kit
    .plugin(
        tauri_plugin_krizaka::Builder::new("acme")                  // the scheme the Info.plist declares
            .link_hosts(["www.acme.example", "dev.acme.example"])
            .link_prefixes(["/app"])
            .build(),
    )
    .invoke_handler(tauri::generate_handler![read_document])
```

The window's capability lists `krizaka:default` (and `core:window:allow-start-dragging` for `AppShell desktop`'s title
bar); never `fs`, `shell` or `opener`. The app registers the folder picker with `tauri_plugin_krizaka::dialog::init()` (re-exported: no dependency of its
own); a plugin registered from inside another plugin's setup deadlocks Tauri. Start an app from [`krizaka-template`](https://github.com/krizaka/krizaka-template) (target `desktop`; it was the `template-tauri-app` repository until 2026-10-30, now `krizaka-template-desktop`).

macOS first (Apple Silicon, macOS 14+).

## Errors

No function answers `Result<_, String>` (a test scans the sources). Each module has its own error enum, a `std::error::Error`
with a `code()`: `ScopeError`, `FilesError`, `SecretError`, `SettingsError`, `MenuError`, `FeedError`, `OriginError`,
`device_flow::Failure` and `VaultError`. A command fails with `CommandError`, which the page receives as

```json
{ "code": "scope_outside", "message": "the path is outside the granted folders" }
```

The `code` is the contract (snake_case, never renamed): all of them are listed, with their message, in
[`plugin/src/error.rs`](plugin/src/error.rs) (`CODES`). The message is fixed text that never repeats what the page sent
(a path, a key, a value). A product's own command returns `CommandError` too, and `?` converts the kit's errors.

## Film tooling (`film/`, `.github/actions/film`)

The journeys of the Mac apps are filmed the same way, with one implementation: WebDriver screenshots of the
app window (`film.mjs`, no screen recording, no macOS permission), collapsed (blank start cut, idle stretches held at most 1.2 s),
joined into one mp4 (`join-cli.mjs`, refuses under 3 screens: it counts the screens of the frame list, not the raw frames; `finish()` refuses under 30 raw frames and names the skipped captures and the last cause), the web clips trimmed (`trim-cli.mjs`), and a small client of the
app's embedded WebDriver (`webdriver.mjs`). No dependency; `node --test film/test/*.test.mjs`. The composite action installs
ffmpeg and outputs the directory.

<!-- krizaka:workflows:start -->
## Workflows

What runs in the Actions tab of this repository.

- **CI** (`ci.yml`): Lint, tests and build of the repository. Runs on push, on every pull request.
- **Dependabot auto-merge** (`dependabot-automerge.yml`): Auto-merges safe Dependabot updates. Runs on every pull request.
- **Docs site** (`pages.yml`): Builds and checks rust.krizaka.com (the home and the API docs), and deploys it to GitHub Pages from main, after the Rust checks. Runs on every pull request, in the merge queue, on push to main, on demand.
- **Language guards** (`lang-guards.yml`): Rust guards: rustfmt, clippy, cargo-deny, tests. Runs on every pull request, in the merge queue, on push.
- **Merge resolution** (`merge-resolution.yml`): Fails a PR that drops what main added without a deletion-explained line. Runs on every pull request.
- **Rust checks** (`rust.yml`): The Rust checks of the kit. Runs called by other workflows.
- **Scorecard** (`scorecard.yml`): OpenSSF Scorecard of the repository. Runs when branch rules change, on a schedule, on demand.
- **Security scan** (`security.yml`): Secret scan (gitleaks) and workflow scan (zizmor); both are required checks. Runs on every pull request, in the merge queue, on push.
<!-- krizaka:workflows:end -->
