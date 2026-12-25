#!/usr/bin/env node
/* Puts the API reference beside the built pages: what `cargo doc --workspace --no-deps` wrote in target/doc is copied into out/, so each
   crate keeps the address it has always had (/krizaka_rust/, /tauri_plugin_krizaka/). It stops when a crate has no reference, or when a
   file of the reference would replace a page of the site. Usage: node scripts/add-reference.mjs */
import { cpSync, existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const SITE = fileURLToPath(new URL("..", import.meta.url));
const [reference, out] = [join(SITE, "..", "target", "doc"), join(SITE, "out")];
const { crates } = JSON.parse(readFileSync(join(SITE, "lib", "generated", "crates.json"), "utf8"));

for (const { name, doc } of crates) {
  if (!existsSync(join(reference, doc, "index.html"))) throw new Error(`add-reference: no reference of ${name}: run \`cargo doc --workspace --no-deps\` first`);
}
const pages = new Set(["index.html", "404.html", "fr", "en", "_next", "marks"]);
const clash = readdirSync(reference).filter((entry) => pages.has(entry));
if (clash.length) throw new Error(`add-reference: the reference would replace ${clash.join(", ")}`);
cpSync(reference, out, { recursive: true });
console.log(`add-reference: ${crates.map(({ doc }) => `/${doc}/`).join(", ")}`);
