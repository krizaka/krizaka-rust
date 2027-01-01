import { test } from "node:test";
import assert from "node:assert/strict";
import { addressOf, LOCALES, REFERENCES, source, withSite, words } from "./built-site.mjs";

/* The home as a visitor reads it (krizaka-internal#8129), against the messages and the Cargo files. */

const field = (toml, name) => new RegExp(`^${name} = "([^"]+)"`, "m").exec(source(toml))[1];
const CRATES = ["Cargo.toml", "plugin/Cargo.toml"].map((toml) => ({ name: field(toml, "name"), version: field(toml, "version"), rust: field(toml, "rust-version") }));

test("the first screen holds the title, the lead, the state and the button", () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      const { hero } = words(locale).home;
      for (const [width, height] of [[360, 780], [1440, 900]]) {
        const page = await open({ path: addressOf(locale), width, height });
        const shown = {
          title: page.getByRole("heading", { level: 1, name: hero.promise, exact: true }),
          lead: page.getByText(hero.lead, { exact: true }),
          state: page.locator("[data-state-of-the-library]").first(),
          button: page.locator("main").getByRole("link", { name: hero.action }).first(),
        };
        assert.equal(await shown.state.textContent(), `${hero.stage} ${hero.release}`);
        assert.equal(await shown.button.getAttribute("href"), REFERENCES[0]);
        for (const [name, element] of Object.entries(shown)) {
          const box = await element.boundingBox();
          assert.ok(box.y >= 0 && box.y + box.height <= height && box.x >= 0 && box.x + box.width <= width, `${locale} ${width}×${height}: the ${name} is at ${JSON.stringify(box)}`);
        }
      }
    }
  }));

test("the sections are the ones of the boards, in their order", () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      const { home } = words(locale);
      const page = await open({ path: addressOf(locale) });
      assert.deepEqual(await page.locator("main :is(h1, h2)").allTextContents(), [home.hero.promise, home.install.label, home.example.title, home.crates.title, home.closing.title]);
      assert.equal(await page.locator("main #installer").count(), 1, "where « Démarrer » leads");
    }
  }));

test("the versions are the ones of the Cargo files", () =>
  withSite(async (open) => {
    const newest = CRATES.map(({ rust }) => rust).toSorted((a, b) => a.localeCompare(b, "en", { numeric: true })).at(-1);
    for (const locale of LOCALES) {
      const { facts } = words(locale).home;
      const page = await open({ path: addressOf(locale) });
      const install = page.locator("[data-block=install]");
      const lines = await install.locator("pre").textContent();
      for (const { name } of CRATES) assert.ok(lines.includes(`${name} = { git = "https://github.com/krizaka/krizaka-rust", tag = "v${CRATES[0].version}" }`), lines);
      const stated = await install.locator("dl > div").evaluateAll((pairs) => pairs.map((pair) => [...pair.children].map((one) => one.textContent)));
      assert.deepEqual(stated, [
        [facts.version, CRATES[0].version],
        [facts.rust, facts.orLater.replace("{version}", newest)],
        [facts.tauri, /^tauri = \{ version = "([^"]+)"/m.exec(source("plugin/Cargo.toml"))[1]],
        [facts.license, field("Cargo.toml", "license")],
      ]);
      assert.match(await page.locator("footer").textContent(), new RegExp(`v${CRATES[0].version.replaceAll(".", "\\.")}`));
    }
  }));

test("the footer names the company and its city, without its number, in both languages", () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      const page = await open({ path: addressOf(locale) });
      const footer = await page.locator("footer").textContent();
      assert.match(footer, /Technologies Krizaka Inc\. · Montréal/);
      assert.doesNotMatch(footer, /NEQ/, "the company's number stays on krizaka.com");
    }
  }));

test("the two crates have their reference and their version, on a computer and on a phone", () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      for (const [width, shown, row] of [[1440, "table", "tbody tr"], [390, "phone", ":scope > div"]]) {
        const page = await open({ path: addressOf(locale), width });
        const drawings = page.locator("[data-rows]:visible");
        assert.deepEqual(await drawings.evaluateAll((all) => all.map((one) => one.dataset.rows)), [shown], `${width}: the rows are read once`);
        const rows = await drawings.locator(row).evaluateAll((all) => all.map((one) => ({ name: one.querySelector("a").textContent, href: one.querySelector("a").getAttribute("href"), text: one.textContent })));
        assert.deepEqual(rows.map(({ name, href }) => [name, href]), CRATES.map(({ name }, index) => [name, REFERENCES[index]]));
        for (const [index, { text }] of rows.entries()) assert.ok(text.endsWith(CRATES[index].version), text);
      }
    }
  }));

test("the page says the reference is in English", () =>
  withSite(async (open) => {
    const said = { fr: "La documentation de l’API est en anglais.", en: "The API documentation is in English." };
    for (const locale of LOCALES) {
      const page = await open({ path: addressOf(locale) });
      assert.ok(await page.locator("main section", { has: page.locator("[data-rows]") }).getByText(said[locale]).isVisible(), locale);
    }
  }));
