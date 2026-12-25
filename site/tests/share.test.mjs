import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { SHARE_SIZE, shareCard, shareImage } from "../lib/share.ts";

const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url));
const sentence = (locale) => JSON.parse(read(`messages/${locale}.json`)).home.hero.promise;

/** Every text of an element tree, in order. */
const textsOf = (node) => {
  if (typeof node === "string") return [node];
  if (Array.isArray(node)) return node.flatMap(textsOf);
  return node?.props ? textsOf(node.props.children) : [];
};

test("the share image says the promise in each language", async () => {
  const images = [];
  for (const locale of ["fr", "en"]) {
    assert.deepEqual(textsOf(shareCard(sentence(locale))), ["Krizaka Rust", sentence(locale), "rust.krizaka.com"]);
    const png = Buffer.from(await shareImage(sentence(locale)).arrayBuffer());
    assert.equal(png.subarray(1, 4).toString(), "PNG");
    assert.deepEqual({ width: png.readUInt32BE(16), height: png.readUInt32BE(20) }, SHARE_SIZE);
    images.push(png);
  }
  assert.notDeepEqual(images[0], images[1], "one image per language");
});

/* The small drawings of the Krizaka mark (krizaka-ui#1201), at the tag @krizaka/ui@5.12.0: packages/ui/src/marks/official/. */
const OFFICIAL = {
  "krizaka-small-light.svg": "37fb5b1a6b2ff1cd5bbd0bd23e119079617c7425fffc2c94ff5d2d7caf5ebee0",
  "krizaka-small-dark.svg": "704088d38cbeb12724e9463bf3fa0c7d5fa5922a24e1374359f8ef2f30163af3",
};

test("the icons are the official drawings", () => {
  for (const [file, sha256] of Object.entries(OFFICIAL)) assert.equal(createHash("sha256").update(read(`public/marks/${file}`)).digest("hex"), sha256, file);
});
