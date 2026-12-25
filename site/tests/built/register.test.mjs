import { test } from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { addressOf, LOCALES, lostIn, PAGES, THEMES, withSite, words } from "./built-site.mjs";

/* The product register on the built site (krizaka-internal#8129): the bar, the footer, the faces and the theme of the validated boards,
   drawn by @krizaka/ui. */

/** The theme a page shows: its switch, its ground, and the colour it gives the browser's own bar. */
const shownTheme = (page) =>
  page.evaluate(() => ({
    light: document.documentElement.classList.contains("light"),
    ground: getComputedStyle(document.body).backgroundColor,
    around: [...document.querySelectorAll('meta[name="theme-color"]')]
      .filter((meta) => matchMedia(meta.media).matches)
      .map((meta) => {
        const probe = document.createElement("i");
        probe.style.color = meta.content;
        return document.body.appendChild(probe) && getComputedStyle(probe).color;
      }),
  }));

test("the theme follows the system", () =>
  withSite(async (open) => {
    for (const colorScheme of THEMES) {
      for (const path of PAGES) {
        const { light, ground, around } = await shownTheme(await open({ path, colorScheme }));
        assert.equal(light, colorScheme === "light", `${path} in a ${colorScheme} system`);
        assert.deepEqual(around, [ground], `${path}: one theme-color, the page's own ground in ${colorScheme}`);
      }
      const chosen = colorScheme === "light" ? "dark" : "light";
      assert.equal((await shownTheme(await open({ theme: chosen, colorScheme }))).light, chosen === "light", "a saved choice wins");
    }
    const page = await open({ colorScheme: "light" });
    await page.emulateMedia({ colorScheme: "dark" });
    await page.waitForFunction(() => !document.documentElement.classList.contains("light"));
  }));

/** The faces the browser really drew an element with, not the ones the styles ask for. */
async function facesOf(page, selector) {
  const session = await page.context().newCDPSession(page);
  await session.send("DOM.enable");
  await session.send("CSS.enable");
  const { root } = await session.send("DOM.getDocument");
  const { nodeId } = await session.send("DOM.querySelector", { nodeId: root.nodeId, selector });
  const { fonts } = await session.send("CSS.getPlatformFontsForNode", { nodeId });
  return [...new Set(fonts.map((font) => font.familyName))];
}

test("the two faces are the ones of the register", () =>
  withSite(async (open) => {
    for (const [path, titles, texts] of [
      [addressOf("fr"), ["h1", "main h2:not(.sr-only)", "header a"], ["main p", "main dd", "footer li a"]],
      [lostIn("fr"), ["h1", "header a"], ["main h1 + p", "footer li a"]],
    ]) {
      const page = await open({ path });
      for (const title of titles) assert.deepEqual(await facesOf(page, title), ["Plus Jakarta Sans"], `${path} ${title}`);
      for (const text of texts) assert.deepEqual(await facesOf(page, text), ["Atkinson Hyperlegible Next"], `${path} ${text}`);
    }
  }));

const MARKED = ["Krizaka", "Sovkora", "Verikora", "Folioviv", "Kridoc", "Krizaka Agents"];
const BLOG = { en: "Blog", fr: "Blogue" };

test("the family strip holds six marks and five sites", () =>
  withSite(async (open) => {
    for (const locale of LOCALES) {
      const page = await open({ path: addressOf(locale) });
      const rows = await page.locator("footer [data-family-strip] ul").evaluateAll((lists) =>
        lists.map((list) => [...list.children].map((item) => ({ name: item.textContent, marks: item.querySelectorAll("svg").length, here: item.querySelector("[aria-current=page]") !== null, href: item.querySelector("a")?.href }))),
      );
      assert.equal(rows.length, 2);
      const [marked, sites] = rows;
      assert.deepEqual(marked.map(({ name, marks }) => [name, marks]), MARKED.map((name) => [name, 1]), `${locale}: the six marks`);
      assert.deepEqual(sites.map(({ name, marks }) => [name, marks]), [BLOG[locale], "Krizaka UI", "Krizaka Java", "Krizaka TypeScript", "Krizaka Rust"].map((name) => [name, 0]), `${locale}: the five sites`);
      assert.deepEqual(sites.filter((site) => site.here).map((site) => site.name), ["Krizaka Rust"]);
      for (const { name, here, href } of [...marked, ...sites]) if (!here) assert.match(href, /^https:\/\/(?!github|dev\.)/, name);
      assert.doesNotMatch(await page.content(), /lab\.krizaka\.com|Krizaka Lab/);
    }
  }));

test("the targets of the frame are large enough", () =>
  withSite(async (open) => {
    for (const path of PAGES) {
      for (const width of [360, 1440]) {
        const page = await open({ path, width });
        if (width === 360) await page.locator(`button[aria-label="${words(path.slice(1, 3)).bar.open}"]:visible`).click();
        const targets = await page.locator(":is(.kz-site-bar, footer) :is(a, button):visible").evaluateAll((list) =>
          list.map((one) => {
            const { width: across, height } = one.getBoundingClientRect();
            return { name: one.getAttribute("aria-label") ?? one.textContent, across, height };
          }),
        );
        // The bar (brand, two sections, source, theme, language) and the footer (ten of the family, three of this site, the
        // signature, the version, two legal links, four accounts).
        assert.ok(targets.length >= 26, `${path} ${width}: ${targets.length} targets`);
        assert.deepEqual(targets.filter(({ across, height }) => height < 44 || across < 24), [], `${path} at ${width}px`);
      }
    }
  }));

const AXE = createRequire(import.meta.url).resolve("axe-core/axe.min.js");

test("the pages pass axe in both themes", () =>
  withSite(async (open) => {
    const found = [];
    for (const colorScheme of THEMES) {
      for (const width of [390, 1440]) {
        for (const path of PAGES) {
          const page = await open({ path, colorScheme, width });
          await page.addScriptTag({ path: AXE });
          const { violations } = await page.evaluate(() => globalThis.axe.run());
          found.push(...violations.map(({ id, nodes }) => `${path} ${colorScheme} ${width}: ${id}: ${nodes.map((node) => node.target).join(", ")}`));
          await page.context().close();
        }
      }
    }
    assert.deepEqual(found, []);
  }));

/** Runs in the page: what sticks out of the window's width, outside a scroller made for that (a code block, a table). */
function stickingOut() {
  const width = document.documentElement.clientWidth;
  const inScroller = (element) => {
    for (let parent = element.parentElement; parent && parent !== document.body; parent = parent.parentElement) {
      if (getComputedStyle(parent).overflowX !== "visible") return true;
    }
    return false;
  };
  const wide = [...document.body.querySelectorAll("*")].filter((element) => {
    const { left, right, width: across, height } = element.getBoundingClientRect();
    return across && height && (right > width + 1 || left < -1) && element.checkVisibility({ visibilityProperty: true }) && getComputedStyle(element).clipPath === "none" && !inScroller(element);
  });
  const scrolled = document.documentElement.scrollWidth - width;
  return [...(scrolled > 1 ? [`the document is ${scrolled}px too wide`] : []), ...wide.map((element) => `<${element.tagName.toLowerCase()} class="${element.className}">`)];
}

test("no page scrolls sideways", () =>
  withSite(async (open) => {
    for (const colorScheme of THEMES) {
      for (const width of [320, 360, 390, 768, 1024, 1280, 1440]) {
        for (const path of PAGES) {
          const page = await open({ path, colorScheme, width });
          assert.deepEqual(await page.evaluate(stickingOut), [], `${path} at ${width}px, ${colorScheme}`);
          await page.context().close();
        }
      }
    }
  }));
