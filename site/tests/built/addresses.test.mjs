import { test } from "node:test";
import assert from "node:assert/strict";
import { built, REFERENCES, SITE_URL, withSite } from "./built-site.mjs";

const pathOf = (page) => page.evaluate(() => location.pathname + location.hash);

test("every former address leads to the same page", () =>
  withSite(async (open) => {
    // The French home was the root; it keeps the reader's anchor. The English one has not moved.
    for (const [from, to] of [["/", "/fr/"], ["/#installer", "/fr/#installer"], ["/en/", "/en/"]]) {
      const page = await open({ path: from });
      await page.waitForURL((url) => url.pathname === new URL(to, url).pathname);
      assert.equal(await pathOf(page), to, from);
      assert.equal(await page.locator("h1").count(), 1);
    }
    const still = await open({ path: "/", javaScriptEnabled: false });
    await still.waitForURL("**/fr/");
    // A search engine passes the rank of the old address on: the new one is canonical, and nothing says noindex.
    const redirect = built("index.html");
    assert.ok(redirect.includes(`<link rel="canonical" href="${SITE_URL}/fr/">`));
    assert.ok(redirect.includes('<a href="/fr/">'));
    assert.doesNotMatch(redirect, /noindex/);
  }));

test("the API reference keeps its addresses", () =>
  withSite(async (open) => {
    for (const [index, name] of ["krizaka_rust", "tauri_plugin_krizaka"].entries()) {
      for (const path of [REFERENCES[index], `/${name}/`]) {
        const page = await open({ path });
        assert.equal(await page.locator("h1").textContent().then((title) => title.includes(name)), true, path);
        assert.equal(await page.locator(`a[href="${SITE_URL}/"]`).count(), 1, `${path}: the way back to the site`);
      }
    }
  }));
