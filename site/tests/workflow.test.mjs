import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const workflow = readFileSync(new URL("../../.github/workflows/pages.yml", import.meta.url), "utf8").replaceAll(/^\s*#.*\n/gm, "");
const places = (...steps) => steps.map((step) => workflow.indexOf(step));

test("a pull request builds the site and never publishes it", () => {
  for (const trigger of ["pull_request:", "merge_group:", "workflow_dispatch:"]) assert.match(workflow, new RegExp(`^  ${trigger}$`, "m"));
  assert.match(workflow, /^ {2}push:\n {4}branches: \[main\]$/m);
  assert.doesNotMatch(workflow, /^\s+paths:/m, "a filtered check never reports");
  // The shared workflow, pinned, holds the one deploy job: it publishes from main only, never for a pull request or the queue.
  assert.match(workflow, /uses: krizaka\/\.github\/\.github\/workflows\/pages-site\.yml@[0-9a-f]{40} # main/);
  assert.doesNotMatch(workflow, /deploy-pages|upload-pages-artifact|deploy: /);
});

test("main waits for the Rust checks, a pull request does not run them twice", () => {
  assert.match(workflow, /checks:\n(?:.*\n)*? {4}if: \$\{\{ github\.event_name != 'pull_request' && github\.event_name != 'merge_group' \}\}\n(?:.*\n)*? {4}uses: \.\/\.github\/workflows\/rust\.yml/);
  assert.match(workflow, /needs: checks\n {4}if: \$\{\{ !cancelled\(\) && \(needs\.checks\.result == 'success' \|\| github\.event_name == 'pull_request' \|\| github\.event_name == 'merge_group'\) \}\}/);
});

test("the reference is built on macOS, then the site, then the checks of the built site", () => {
  assert.match(workflow, /runs-on: macos-15/);
  assert.match(workflow, /RUSTDOCFLAGS=-D warnings --html-before-content site\/rustdoc-header\.html/);
  const order = places("cargo +stable doc --workspace --no-deps", "npm run build", "npm run reference", "npm run test:built", "krizaka-seo-family");
  assert.ok(order[0] > 0);
  assert.deepEqual(order, order.toSorted((a, b) => a - b));
  assert.ok(workflow.includes("npm run lint") && /^\s+npm test$/m.test(workflow));
});
