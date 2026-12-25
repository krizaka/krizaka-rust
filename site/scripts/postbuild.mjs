#!/usr/bin/env node
/* After `next build`: out/index.html. The French home was the root until both languages took a prefix, and GitHub Pages cannot answer
   301, so the old address is a small page that leads to the new one: at once with JavaScript (the anchor is kept), by `meta refresh`
   without it, by a plain link in the last resort. Its canonical is the new page and it says no `noindex`: a search engine passes the
   rank of the old address on (krizaka-internal#8140). Usage: node scripts/postbuild.mjs */
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { homePath, ROOT_LOCALE } from "../lib/locale.ts";
import { SITE_NAME, SITE_URL } from "../lib/site.ts";

export function redirectTo(path, lang) {
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${SITE_NAME}</title>
<link rel="canonical" href="${SITE_URL}${path}">
<script>location.replace("${path}" + location.hash)</script>
<meta http-equiv="refresh" content="0; url=${path}">
</head>
<body><p><a href="${path}">${SITE_NAME}</a></p></body>
</html>
`;
}

writeFileSync(fileURLToPath(new URL("../out/index.html", import.meta.url)), redirectTo(homePath(ROOT_LOCALE), ROOT_LOCALE));
console.log(`postbuild: / leads to ${homePath(ROOT_LOCALE)}`);
