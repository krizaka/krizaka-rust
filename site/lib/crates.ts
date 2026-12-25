/* What the build read of the two crates (scripts/gen-crates.mjs, run before `next build`). */
import type { CrateFacts } from "./home";
import generated from "./generated/crates.json";

export const crates: CrateFacts = generated;
