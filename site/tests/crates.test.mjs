import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { exampleOf, lineOf, readCrates, SCOPE_TEST } from "../scripts/gen-crates.mjs";
import { exampleIn, homeContent } from "../lib/home.ts";

/* What the home states of the two crates comes from their own files (krizaka-internal#8129): nothing of the sort is typed. */

const read = (path) => readFileSync(new URL(`../../${path}`, import.meta.url), "utf8");
const words = (locale) => JSON.parse(readFileSync(new URL(`../messages/${locale}.json`, import.meta.url), "utf8")).home;
const SOURCES = { root: read("Cargo.toml"), plugin: read("plugin/Cargo.toml"), scope: read("src/scope.rs"), example: read("tests/site_example.rs"), commit: "a".repeat(40) };
const field = (toml, name) => new RegExp(`^${name} = "([^"]+)"`, "m").exec(toml)[1];

test("the Rust version is the one both crates accept", () => {
  const asked = [field(SOURCES.root, "rust-version"), field(SOURCES.plugin, "rust-version")];
  const { rustVersion } = readCrates(SOURCES);
  assert.ok(asked.includes(rustVersion), `${rustVersion} is one of ${asked.join(", ")}`);
  for (const one of asked) assert.ok(rustVersion.localeCompare(one, "en", { numeric: true }) >= 0, `${rustVersion} is not under ${one}`);
  // Versions are compared as numbers, whichever crate asks the most.
  const asks = (root, plugin) => readCrates({ ...SOURCES, root: SOURCES.root.replace(/^rust-version = .*$/m, `rust-version = "${root}"`), plugin: SOURCES.plugin.replace(/^rust-version = .*$/m, `rust-version = "${plugin}"`) }).rustVersion;
  assert.equal(asks("1.100", "1.88"), "1.100");
  assert.equal(asks("1.9", "1.88"), "1.88");
});

test("the example links to the line of its test", () => {
  const { test: place } = readCrates(SOURCES);
  assert.equal(SOURCES.scope.split("\n")[place.line - 1].trim(), `fn ${SCOPE_TEST.name}() {`);
  assert.equal(place.href, `https://github.com/krizaka/krizaka-rust/blob/${SOURCES.commit}/src/scope.rs#L${place.line}`);
  assert.throws(() => lineOf("fn another() {", SCOPE_TEST.name), /moved or was renamed/);
});

test("the example is the lines a Rust test runs, with its two comments in the reader's language", () => {
  const code = exampleOf(SOURCES.example);
  assert.match(code, /^let mut scope = ScopeStore::default\(\);\n/);
  assert.doesNotMatch(code, /<\/?page>/);
  assert.equal(exampleIn(code, words("en").example.comments, words("en").example.comments), code, "English is the test itself");
  const french = exampleIn(code, words("en").example.comments, words("fr").example.comments);
  for (const comment of Object.values(words("fr").example.comments)) assert.ok(french.includes(`// ${comment}`), comment);
  for (const comment of Object.values(words("en").example.comments)) assert.ok(!french.includes(comment), comment);
  assert.throws(() => exampleIn("let a = 1;", words("en").example.comments, words("fr").example.comments), /comment/);
  assert.throws(() => exampleOf("// <page>\nlet a = 1;"), /marks/);
});

test("the build stops when a fact is missing from the Cargo files", () => {
  for (const name of ["version", "license", "rust-version"]) {
    assert.throws(() => readCrates({ ...SOURCES, root: SOURCES.root.replace(new RegExp(`^${name} = .*$`, "m"), "") }), new RegExp(name));
    assert.throws(() => readCrates({ ...SOURCES, plugin: SOURCES.plugin.replace(new RegExp(`^${name} = .*$`, "m"), "") }), new RegExp(name));
  }
  assert.throws(() => readCrates({ ...SOURCES, plugin: SOURCES.plugin.replace(/^tauri = .*$/m, "") }), /tauri/);
  assert.throws(() => readCrates({ ...SOURCES, plugin: SOURCES.plugin.replace(/^license = .*$/m, 'license = "MIT"') }), /licence/);
});

test("the lines to copy install both crates at the version's tag", () => {
  const facts = readCrates(SOURCES);
  const { install } = homeContent(words("en"), words("en"), facts);
  for (const locale of ["fr", "en"]) assert.ok(words(locale).hero.lead.includes(`Tauri\u00a0${facts.tauriVersion}.`), `${locale}: the lead names the Tauri of the plugin`);
  const version = field(SOURCES.root, "version");
  for (const name of ["krizaka-rust", "tauri-plugin-krizaka"]) assert.ok(install.includes(`${name} = { git = "https://github.com/krizaka/krizaka-rust", tag = "v${version}" }`), install);
});
