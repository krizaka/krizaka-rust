/* The stand-ins of the boards, copied and not redrawn: `Split`, `State`, `Rows`. Each is a declared gap of Krizaka UI: the first two end
   with krizaka-internal#8090, `Rows` has no ticket yet. */
import { DescriptionList, type DescriptionItem } from "@krizaka/ui/description-list";
import { Section, SectionHeading } from "@krizaka/ui/page";
import { Fragment, type ReactNode } from "react";

/* Gap L1: a table whose rows hold a sentence, on a phone. Under 36rem `DataTable` turns each row into a card inside its own frame and
   sets the sentence flush right under its label. Until it has that phone mode, the same rows are a `DescriptionList` under 40rem
   (the name, the sentence, then the short facts as one quiet line) and the table from 40rem. One of the two is `display: none` at
   any width, so a reader and a screen reader meet the rows once. The sizes are gap 13: `DescriptionList` has one. */
export function Rows({ table, items, label }: Readonly<{ table: ReactNode; items: readonly DescriptionItem[]; label: string }>) {
  return (
    <>
      <div className="hidden sm:block" data-rows="table">
        {table}
      </div>
      <DescriptionList
        aria-label={label}
        data-rows="phone"
        className="gap-0 divide-y divide-border-default border-y border-border-default sm:hidden [&>div]:py-4 [&_dd]:mt-1.5 [&_dd]:text-body-md [&_dd]:text-fg-secondary [&_dd>span]:mt-1.5 [&_dd>span]:text-caption [&_dt]:text-body-md [&_dt]:font-normal [&_dt]:text-fg"
        items={items}
      />
    </>
  );
}

/** A heading on the left, its content on the right: the page's one split, about 1 : 1.6, one column on a phone. */
export function Split({ id, title, lead, children }: Readonly<{ id: string; title: string; lead?: string; children: ReactNode }>) {
  return (
    <Section aria-labelledby={id}>
      <div className="grid gap-x-16 gap-y-2 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)]">
        <div className="min-w-0 self-start">
          <SectionHeading id={id} title={title} lead={lead} />
        </div>
        <div className="min-w-0">{children}</div>
      </div>
    </Section>
  );
}

/** The state of the library, in the page's own type: sentences of normal text, which break between them before inside one. No badge,
    no ribbon, no date. */
export function State({ sentences, className = "" }: Readonly<{ sentences: readonly string[]; className?: string }>) {
  return (
    <p className={`m-0 text-body-sm text-fg-secondary ${className}`} data-state-of-the-library="">
      {sentences.map((sentence, index) => (
        <Fragment key={sentence}>
          {index > 0 && " "}
          <span className="inline-block">{sentence}</span>
        </Fragment>
      ))}
    </p>
  );
}
