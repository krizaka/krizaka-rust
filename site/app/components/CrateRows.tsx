"use client";

import { DataTable, type DataTableColumn } from "@krizaka/ui/data-table";
import type { CrateRow } from "@/lib/home";
import type { TranslationDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { Rows } from "./parts";

type CrateRowsProps = Readonly<{ locale: Locale; words: Pick<TranslationDictionary["home"]["crates"], "title" | "crate" | "what" | "version">; rows: readonly CrateRow[] }>;

const NAME = "font-semibold text-fg no-underline hover:underline focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring";

/** « Label : value » as each language writes it (a no-break space before the colon in French). */
const pair = (label: string, value: string, locale: Locale) => `${label}${locale === "fr" ? "\u00a0" : ""}: ${value}`;

/** The crate's name, a link to its reference. */
function Name({ crate, phone = false }: Readonly<{ crate: CrateRow; phone?: boolean }>) {
  return (
    <a href={crate.href} className={phone ? `inline-flex min-h-11 items-center ${NAME}` : NAME}>
      <code>{crate.name}</code>
    </a>
  );
}

/** The two crates as rows: the name, what it is, its version. */
export default function CrateRows({ locale, words, rows }: CrateRowsProps) {
  /* Gap L1: the `title` column of DataTable takes all the slack and squeezes a sentence beside it. Here the sentence is the wide
     column, and the name an untyped one with its own link. */
  const columns: DataTableColumn<CrateRow>[] = [
    { id: "name", header: words.crate, value: (row) => row.name, card: "title", width: 344, cell: (row) => <Name crate={row} /> },
    { id: "what", header: words.what, value: (row) => row.what },
    { id: "version", header: words.version, type: "number", align: "end", value: (row) => row.version },
  ];
  return (
    <Rows
      label={words.title}
      table={<DataTable rows={rows} columns={columns} getRowId={(row) => row.name} caption={words.title} />}
      items={rows.map((row) => ({ id: row.name, term: <Name crate={row} phone />, details: row.what, hint: pair(words.version, row.version, locale) }))}
    />
  );
}
