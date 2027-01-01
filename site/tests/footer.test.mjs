import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { org } from "@krizaka/org";
import { siteFooterConfig } from "@krizaka/ui/site-footer/config";
import { familyLabels } from "@krizaka/ui/sites";

/* One footer (SiteFoot): the library's SiteFooter, whose legal line, legal links and social accounts are @krizaka/org's. The built
   pages are read by built/register.test.mjs; this keeps a second footer, or a typed address, out of the sources. */
const read = (file) => readFileSync(new URL(`../${file}`, import.meta.url), "utf8");
const walk = (dir) => readdirSync(new URL(`../${dir}/`, import.meta.url), { withFileTypes: true }).flatMap((entry) => (entry.isDirectory() ? walk(`${dir}/${entry.name}`) : [`${dir}/${entry.name}`]));

test("the footer names the family, the company and its legal pages, in both languages, and no company number", () => {
  for (const locale of ["fr", "en"]) {
    const { family, legal, social } = siteFooterConfig(org, { labels: familyLabels[locale] });
    assert.ok(family.members.some((member) => member.id === "rust"), locale);
    assert.ok(
      family.members.every((member) => member.id !== "lab"),
      locale,
    );
    assert.equal(legal.legalName, org.company.legalName);
    assert.deepEqual(
      legal.links.map((link) => link.href),
      org.footer.legal.map((link) => link.url[locale]),
    );
    assert.deepEqual(
      social.map((account) => account.href),
      org.links.social.map((account) => account.url),
    );
    assert.doesNotMatch(JSON.stringify({ family, legal, social }), /neq|\b\d{10}\b/i);
  }
  assert.doesNotMatch(read("app/components/SiteFoot.tsx"), /neq/i);
});

test("the footer is the one every site shares: this site draws no family of its own", () => {
  const foot = read("app/components/SiteFoot.tsx");
  assert.match(foot, /siteFooterConfig\(org, \{/);
  assert.doesNotMatch(foot, /https?:\/\/|className|social|legal:/);
  assert.doesNotMatch(read("app/globals.css"), /kz-site-foot/);
  assert.equal(existsSync(new URL("../app/components/FamilyStrip.tsx", import.meta.url)), false);
  assert.equal(org.family.find((member) => member.id === "rust").url, "https://rust.krizaka.com");
});

test("no second footer and no typed social account", () => {
  const offenders = walk("app")
    .filter((file) => /\.tsx?$/.test(file) && !file.endsWith("/SiteFoot.tsx"))
    .filter((file) => /<FamilyFooter\b|<SiteFooter\b|<footer\b|@krizaka\/ui\/site-footer/.test(read(file)));
  assert.deepEqual(offenders, []);
  assert.deepEqual(walk("app").filter((file) => /\.tsx?$/.test(file) && /instagram\.com|linkedin\.com|youtube\.com|facebook\.com|central\.sonatype|search\.maven\.org/.test(read(file))), []);
});
