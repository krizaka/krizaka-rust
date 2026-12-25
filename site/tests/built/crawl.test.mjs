import { test } from "node:test";
import assert from "node:assert/strict";
import { addressOf, built, LOCALES, SITE_URL, withSite, words } from "./built-site.mjs";

/* What a search engine, an assistant and a shared link read. */

const HOMES = { fr: `${SITE_URL}/fr/`, en: `${SITE_URL}/en/`, "x-default": `${SITE_URL}/en/` };

/** `[hreflang, address]` of every alternate in a piece of markup. */
const alternatesOf = (markup) => Object.fromEntries([...markup.matchAll(/hreflang="([^"]+)" href="([^"]+)"/gi)].map(([, language, href]) => [language, href]));

test("the sitemap names both languages and the default", () => {
  const entries = [...built("sitemap.xml").matchAll(/<url>[\s\S]*?<\/url>/g)].map(([entry]) => entry);
  assert.deepEqual(entries.map((entry) => /<loc>([^<]+)<\/loc>/.exec(entry)[1]), [HOMES.fr, HOMES.en]);
  for (const entry of entries) {
    assert.deepEqual(alternatesOf(entry), HOMES);
    assert.match(entry, /<lastmod>\d{4}-\d{2}-\d{2}/);
  }
});

test("llms.txt lists the pages of the site", () => {
  const text = built("llms.txt");
  const links = [...text.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map(([, href]) => href);
  for (const page of [HOMES.fr, HOMES.en, `${SITE_URL}/krizaka_rust/index.html`, `${SITE_URL}/tauri_plugin_krizaka/index.html`, "https://www.krizaka.com"]) assert.ok(links.includes(page), page);
  assert.doesNotMatch(text, /\/\/dev\./);
});

test("the structured data leads back to Krizaka", () => {
  for (const locale of LOCALES) {
    const nodes = [...built(`${locale}/index.html`).matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(([, json]) => JSON.parse(json));
    assert.deepEqual(nodes.map((node) => node["@type"]), ["WebSite", "SoftwareSourceCode"]);
    for (const node of nodes) assert.equal(node.publisher["@id"], "https://www.krizaka.com/#organization");
    assert.equal(nodes[1].codeRepository, "https://github.com/krizaka/krizaka-rust");
  }
});

test("a home says its title, its description, its address and its image", () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      const { hero } = words(locale).home;
      const page = await open({ path: addressOf(locale) });
      const head = await page.evaluate(() => {
        const content = (selector) => document.head.querySelector(selector)?.getAttribute("content");
        return {
          title: document.title,
          description: content('meta[name="description"]'),
          canonical: document.head.querySelector('link[rel="canonical"]').href,
          image: content('meta[property="og:image"]'),
          alternates: Object.fromEntries([...document.head.querySelectorAll('link[rel="alternate"][hreflang]')].map((link) => [link.hreflang, link.href])),
          icons: [...document.head.querySelectorAll('link[rel="icon"]')].map((link) => [link.media, new URL(link.href).pathname]),
        };
      });
      assert.deepEqual(head, {
        title: hero.promise,
        description: hero.lead,
        canonical: HOMES[locale],
        image: `${SITE_URL}/${locale}/share.png`,
        alternates: HOMES,
        icons: ["light", "dark"].map((scheme) => [`(prefers-color-scheme: ${scheme})`, `/marks/krizaka-small-${scheme}.svg`]),
      });
      assert.equal(built(`${locale}/share.png`).slice(1, 4), "PNG");
    }
  }));
