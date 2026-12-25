/* What the home states: the lines that install the two crates, the facts beside them, the example, the rows of the crates. Pure (no
   I/O: the tests run it with Node's type stripping): the words are messages, every value was read by scripts/gen-crates.mjs. */

import { format } from "@krizaka/i18n";
import type { TranslationDictionary } from "@/lib/i18n";
import { referencePath } from "./site.ts";

type HomeWords = TranslationDictionary["home"];
type Comments = HomeWords["example"]["comments"];

/** What scripts/gen-crates.mjs read. */
export interface CrateFacts {
  crates: readonly { name: string; doc: string; version: string }[];
  version: string;
  license: string;
  repository: string;
  rustVersion: string;
  tauriVersion: string;
  example: string;
  test: { path: string; href: string; line: number };
}

export interface CrateRow {
  name: string;
  /** The address of its reference. */
  href: string;
  version: string;
  what: string;
}

/** The example with its comments in the reader's language: the test has the English ones. */
export function exampleIn(code: string, written: Comments, read: Comments): string {
  return (Object.keys(written) as (keyof Comments)[]).reduce((lines, key) => {
    if (!lines.includes(`// ${written[key]}`)) throw new Error(`the example has no comment « ${written[key]} »`);
    return lines.replace(`// ${written[key]}`, `// ${read[key]}`);
  }, code);
}

const isDescribed = (doc: string, what: HomeWords["crates"]["hooks"]): doc is keyof typeof what => doc in what;

function rowOf(crate: CrateFacts["crates"][number], words: HomeWords): CrateRow {
  if (!isDescribed(crate.doc, words.crates.hooks)) throw new Error(`the messages do not describe ${crate.name}`);
  return { name: crate.name, href: referencePath(crate.doc), version: crate.version, what: words.crates.hooks[crate.doc] };
}

/** The home in a language; `english` holds the words the example's test is written with. */
export function homeContent(words: HomeWords, english: HomeWords, facts: CrateFacts) {
  const { hero, facts: terms } = words;
  return {
    state: [hero.stage, hero.release],
    install: ["[dependencies]", ...facts.crates.map(({ name }) => `${name} = { git = "${facts.repository}", tag = "v${facts.version}" }`)].join("\n"),
    facts: [
      { term: terms.version, details: facts.version },
      { term: terms.rust, details: format(terms.orLater, { version: facts.rustVersion }) },
      { term: terms.tauri, details: facts.tauriVersion },
      { term: terms.license, details: facts.license },
    ],
    example: { code: exampleIn(facts.example, english.example.comments, words.example.comments), href: facts.test.href, source: format(words.example.source, { path: facts.test.path }) },
    rows: facts.crates.map((crate) => rowOf(crate, words)),
  };
}
