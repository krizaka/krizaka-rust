#!/usr/bin/env node
/* What the home states of the two crates, read from their own files: the version, the licence and the Rust version (Cargo.toml and
   plugin/Cargo.toml), the Tauri version (the `tauri` line of the plugin), the example (tests/site_example.rs, which runs it) and the
   line of the scope test it takes up, at the commit being built. The build stops when one is missing: the page never shows a value
   that was typed or that is gone. Writes the git-ignored lib/generated/crates.json. Usage: node scripts/gen-crates.mjs */

import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "smol-toml";

const SITE = join(dirname(fileURLToPath(import.meta.url)), "..");
const REPOSITORY = join(SITE, "..");
const FILES = { root: "Cargo.toml", plugin: "plugin/Cargo.toml", scope: "src/scope.rs", example: "tests/site_example.rs" };
export const SCOPE_TEST = { path: FILES.scope, name: "refuses_paths_outside_the_scope_and_dotdot_escapes" };
const MARKS = { open: "// <page>", close: "// </page>" };

function factOf(path, value, name) {
  if (typeof value !== "string" || !value) throw new Error(`gen-crates: no ${name} in ${path}`);
  return value;
}

function crateOf(path, toml) {
  const { package: manifest = {} } = parse(toml);
  const fact = (name) => factOf(path, manifest[name], name);
  const name = fact("name");
  return { name, doc: name.replaceAll("-", "_"), version: fact("version"), license: fact("license"), rustVersion: fact("rust-version"), repository: fact("repository") };
}

/** The line of a test in its file, from 1. */
export function lineOf(source, name) {
  const index = source.split("\n").findIndex((line) => line.trim() === `fn ${name}() {`);
  if (index < 0) throw new Error(`gen-crates: the test ${name} moved or was renamed`);
  return index + 1;
}

/** The lines between the two marks of the example's test, without their indentation. */
export function exampleOf(source) {
  const lines = source.split("\n");
  const [open, close] = [MARKS.open, MARKS.close].map((mark) => lines.findIndex((line) => line.trim() === mark));
  if (open < 0 || close <= open + 1) throw new Error(`gen-crates: the example lost its marks (${MARKS.open}, ${MARKS.close})`);
  const indent = lines[open].indexOf(MARKS.open);
  return lines.slice(open + 1, close).map((line) => line.slice(indent)).join("\n");
}

/** The higher of two versions, compared number by number. */
const higher = (one, other) => (one.localeCompare(other, "en", { numeric: true }) >= 0 ? one : other);

/** Everything the page states, from the text of the four files. The lines it shows install both crates, so the Rust version is the one
    both accept. */
export function readCrates({ root, plugin, scope, example, commit }) {
  const [kit, glue] = [crateOf(FILES.root, root), crateOf(FILES.plugin, plugin)];
  if (kit.license !== glue.license) throw new Error(`gen-crates: one licence is stated, the crates have two (${kit.license}, ${glue.license})`);
  const { tauri } = parse(plugin).dependencies;
  return {
    crates: [kit, glue].map(({ name, doc, version }) => ({ name, doc, version })),
    version: kit.version,
    license: kit.license,
    repository: kit.repository,
    rustVersion: higher(kit.rustVersion, glue.rustVersion),
    tauriVersion: factOf(FILES.plugin, tauri?.version ?? tauri, "tauri version"),
    example: exampleOf(example),
    test: { path: SCOPE_TEST.path, href: `${kit.repository}/blob/${commit}/${SCOPE_TEST.path}#L${lineOf(scope, SCOPE_TEST.name)}`, line: lineOf(scope, SCOPE_TEST.name) },
  };
}

/** The commit being built: the workflow's, else this checkout's. */
const builtCommit = () => process.env.GITHUB_SHA ?? execFileSync("git", ["-C", REPOSITORY, "rev-parse", "HEAD"], { encoding: "utf8" }).trim();

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const sources = Object.fromEntries(Object.entries(FILES).map(([name, path]) => [name, readFileSync(join(REPOSITORY, path), "utf8")]));
  const facts = readCrates({ ...sources, commit: builtCommit() });
  const out = join(SITE, "lib", "generated", "crates.json");
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(facts, null, 2)}\n`);
  console.log(`gen-crates: ${facts.crates.map(({ name, version }) => `${name} ${version}`).join(", ")}, Rust ${facts.rustVersion}, Tauri ${facts.tauriVersion}`);
}
