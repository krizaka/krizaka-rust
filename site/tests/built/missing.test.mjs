import { test } from "node:test";
import assert from "node:assert/strict";
import { addressOf, LOCALES, lostIn, withSite, words } from "./built-site.mjs";

/* A static host serves one 404.html for the site: it holds both languages, and the address picks the one shown (the parent's rule,
   krizaka-internal#8140). Without JavaScript both messages are shown. */
const visible = (page, selector) => page.locator(selector).filter({ visible: true });

test("the 404 speaks the language of the address", () =>
  withSite(async (open) => {
    // Outside both prefixes the reader gets the language of `/`.
    const lost = [...LOCALES.flatMap((locale) => [[locale, lostIn(locale)], [locale, addressOf(locale, "deeper/no-such-page")]]), ["fr", "/no-such-page"], ["fr", "/english"]];
    for (const [locale, path] of lost) {
      const { notFound, bar } = words(locale);
      const page = await open({ path });
      assert.equal(await page.evaluate(() => document.documentElement.lang), locale, path);
      assert.deepEqual(await visible(page, "h1").allTextContents(), [notFound.title]);
      assert.equal(await visible(page, "main p:not([aria-hidden])").filter({ hasText: notFound.body }).count(), 1);
      const back = visible(page, "main a");
      assert.deepEqual([await back.textContent(), await back.getAttribute("href")], [notFound.back, addressOf(locale)]);
      assert.equal(await visible(page, "footer").count(), 1);
      assert.equal(await visible(page, `nav[aria-label="${bar.aria}"]`).count(), 1, `${path}: the bar in ${locale}`);
      const code = await visible(page, ".kz-tpl-error-code").evaluate((one) => {
        const style = getComputedStyle(one);
        return { text: one.textContent, size: Number.parseFloat(style.fontSize), ink: style.color === getComputedStyle(document.body).color, stroke: style.webkitTextStrokeWidth };
      });
      assert.equal(code.text, "404");
      assert.ok(code.size <= 20 && code.ink && code.stroke === "0px", `${path}: a small code in ink, ${JSON.stringify(code)}`);
    }
    const still = await open({ path: lostIn("en"), javaScriptEnabled: false });
    assert.deepEqual(await visible(still, "h1").allTextContents(), LOCALES.map((locale) => words(locale).notFound.title), "without JavaScript, both");
  }));
