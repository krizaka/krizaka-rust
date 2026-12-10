# krizaka-rust's architecture, as code

[ADR-027](https://github.com/krizaka/.github/blob/main/docs/adr/ADR-027-architecture-as-code.md) makes each system's C1 and
C2, current and target, a model in its home repository. This folder is krizaka-rust's.

## Written by hand, here

- [`krizaka-rust.c4`](krizaka-rust.c4): the inside of the `rust` system, in [LikeC4](https://likec4.dev), one element per unit
  bound to its folder:
  - `kit`, the root crate `krizaka-rust`: the rules, pure Rust, no `tauri` dependency;
  - `plugin`, `tauri-plugin-krizaka` (`plugin/`): the glue that applies the rules in an app;
  - `site`, rust.krizaka.com (`site/`): the API documentation and the home, FR and EN.
- The plugin calls the crate and nothing else decides a grant, a path, a link or a menu.
- An element tagged `#planned` exists only in the target, one tagged `#retiring` only today; each names its ADR or issue.

## Generated, never written here

The `rust` system, its name and links (from `@krizaka/org`), the element kinds, and the standard views `rust_c1` and `rust_c2`.
Versions, tags and dependencies are read from `main`, never typed.

## Checked against `main`

The architecture tool of `krizaka/.github` flags a unit on `main` that no current element binds (`undocumented`), an element
bound to something `main` lacks (`phantom`), a planned element already on `main` (`reached`) and a retiring one already gone
(`gone`). Check a change before its pull request (`git add` first; the tool reads tracked files):

```sh
node <krizaka/.github checkout>/tools/architecture/architecture.mjs --local "$(~/.local/bin/kz-config repos)" \
  --use rust=<this checkout> --repo krizaka-rust
```
