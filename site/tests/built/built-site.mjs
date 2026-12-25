/* The built site in a real browser: the pages of out/ on the loopback, opened in Playwright's Chromium. Shared by the tests of this
   folder, which look at a page as a visitor does. They run after the build (`npm run test:built`) and fail without it. */
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";

const SITE = fileURLToPath(new URL("../../", import.meta.url));
const OUT = join(SITE, "out");
const KINDS = { ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".svg": "image/svg+xml", ".png": "image/png", ".woff2": "font/woff2", ".txt": "text/plain; charset=utf-8", ".xml": "application/xml" };

export const LOCALES = ["fr", "en"];
export const THEMES = ["light", "dark"];
export const SITE_URL = "https://rust.krizaka.com";
/** The address of a page in a language: both have a prefix. */
export const addressOf = (locale, slug = "") => `/${locale}/${slug && `${slug}/`}`;
/** An address with no page, in each language. */
export const lostIn = (locale) => addressOf(locale, "no-such-page");
/** The two homes and the page of an unknown address in each language. */
export const PAGES = LOCALES.flatMap((locale) => [addressOf(locale), lostIn(locale)]);
/** The pages of the references cargo doc writes, at the addresses they have had since the first site. */
export const REFERENCES = ["/krizaka_rust/index.html", "/tauri_plugin_krizaka/index.html"];

export const words = (locale) => JSON.parse(readFileSync(join(SITE, "messages", `${locale}.json`), "utf8"));
/** A file of the repository, as text. */
export const source = (path) => readFileSync(join(SITE, "..", path), "utf8");
/** A built file, as text. */
export function built(path) {
  if (!existsSync(join(OUT, "index.html"))) throw new Error("nothing is built: run `npm run build` first");
  return readFileSync(join(OUT, path), "utf8");
}

const isFile = (path) => existsSync(path) && statSync(path).isFile();

/** The file that answers an address, and its status: like the host, an unknown address gets 404.html. */
function answerTo(pathname) {
  const path = join(OUT, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
  return isFile(path) ? { path, status: 200 } : { path: join(OUT, "404.html"), status: 404 };
}

async function serveBuilt() {
  built("index.html");
  const server = createServer((request, response) => {
    const { path, status } = answerTo(decodeURIComponent(new URL(request.url, "http://site").pathname));
    response.writeHead(status, { "Content-Type": KINDS[extname(path)] ?? "application/octet-stream" }).end(readFileSync(path));
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  return { url: `http://127.0.0.1:${server.address().port}`, stop: () => server.close() };
}

/** One browser on the built site: `check(open)`, where `open` gives a page in a visitor's own context. `theme` is the choice the
    visitor saved (none when it is left out), `colorScheme` the theme of the system. */
export async function withSite(check) {
  const site = await serveBuilt();
  const browser = await chromium.launch();
  const open = async ({ path = addressOf("fr"), theme, colorScheme = "light", width = 1440, height = 900, javaScriptEnabled = true }) => {
    const context = await browser.newContext({ viewport: { width, height }, reducedMotion: "reduce", colorScheme, javaScriptEnabled });
    if (theme) await context.addInitScript((value) => localStorage.setItem("kz-theme", value), theme);
    const page = await context.newPage();
    page.setDefaultTimeout(10_000);
    await page.goto(site.url + path, { waitUntil: "load" });
    if (javaScriptEnabled) await page.evaluate(() => document.fonts.ready.then(() => true));
    return page;
  };
  try {
    await check(open);
  } finally {
    await browser.close();
    site.stop();
  }
}
