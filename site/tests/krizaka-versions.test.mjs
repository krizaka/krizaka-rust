import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

// The site is built with the current majors of our libraries (krizaka-internal#8482). A floor only goes up.
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const lock = JSON.parse(read("../package-lock.json"));
const locked = (name) => lock.packages[`node_modules/@krizaka/${name}`].version;
const isAtLeast = (version, floor) => version.localeCompare(floor, "en", { numeric: true }) >= 0;

test("the site takes org 2, config 2 and one version of Krizaka UI, 5.14 or later", () => {
  assert.ok(isAtLeast(locked("org"), "2.0.0"), `org ${locked("org")}`);
  assert.ok(isAtLeast(locked("config"), "2.0.0"), `config ${locked("config")}`);
  assert.ok(isAtLeast(locked("ui"), "5.14.0"), `ui ${locked("ui")}`);
  assert.deepEqual([locked("tokens"), locked("tailwind")], [locked("ui"), locked("ui")]);
});

test("the family strip shows the public members of @krizaka/org, none by exception", () => {
  const strip = read("../app/components/FamilyStrip.tsx");
  assert.match(strip, /member\.visibility === "public"/);
  assert.doesNotMatch(strip, /SHOWN_BY_DECISION/);
});
