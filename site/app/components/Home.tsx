import type { CSSProperties } from "react";
import { Button } from "@krizaka/ui/button";
import { CodeBlock } from "@krizaka/ui/code-block";
import { DescriptionList } from "@krizaka/ui/description-list";
import { Section } from "@krizaka/ui/page";
import { PageHero } from "@krizaka/ui/page-hero";
import { crates } from "@/lib/crates";
import { homeContent } from "@/lib/home";
import { getDictionary, type TranslationDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { SITE_NAME } from "@/lib/site";
import CrateRows from "./CrateRows";
import { Split, State } from "./parts";
import { Frame, REFERENCE } from "./SiteRoot";

/* The home of rust.krizaka.com, as on the boards: the promise and the state of the library, the lines that install the two crates with the
   facts read at build, an example a test runs, the two crates, the way in. Every word is a message; every value is read (lib/home.ts). */

type Words = TranslationDictionary["home"];
type Content = ReturnType<typeof homeContent>;
type CopyWords = Readonly<{ copyLabel: string; copiedLabel: string }>;

/** The room above and under the hero, by the knobs of `PageHero`. */
const HERO_ROOM = { "--kz-hero-top": "clamp(2.5rem, 7vw, 5rem)", "--kz-hero-bottom": "0.5rem" } as CSSProperties;

/** The one action of the page, the same in the hero and at the end. */
function ReadReference({ label }: Readonly<{ label: string }>) {
  return (
    <Button asChild variant="primary" size="lg" className="justify-self-start">
      <a href={REFERENCE}>{label}</a>
    </Button>
  );
}

function Hero({ words, state }: Readonly<{ words: Words["hero"]; state: Content["state"] }>) {
  return (
    <PageHero
      className="lib-hero"
      backdrop="none"
      style={HERO_ROOM}
      title={words.promise}
      aside={
        <div className="grid max-w-120 gap-4">
          <p className="m-0 text-body-lg text-fg-secondary">{words.lead}</p>
          <State sentences={state} />
          <ReadReference label={words.action} />
        </div>
      }
    />
  );
}

/** The lines to copy, and beside them what the build read in the Cargo files. */
function InstallLines({ label, content, copy }: Readonly<{ label: string; content: Content; copy: CopyWords }>) {
  return (
    <Section aria-labelledby="installer" spacing="sm">
      <h2 id="installer" className="sr-only">
        {label}
      </h2>
      <div className="grid gap-x-16 gap-y-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" data-block="install">
        <div className="min-w-0">
          <CodeBlock code={content.install} language="toml" file="Cargo.toml" {...copy} />
        </div>
        {/* Gap 13 (krizaka-internal#8090): DescriptionList has one size, made for a details panel; the pairs take the page's reading sizes. */}
        <DescriptionList
          aria-label={SITE_NAME}
          className="gap-0 self-start divide-y divide-border-default border-y border-border-default [&>div]:py-3.5 [&_dd]:mt-1 [&_dd]:text-body-lg [&_dt]:text-body-sm"
          items={content.facts}
        />
      </div>
    </Section>
  );
}

/** The example, linked to the test of the kit it takes up, at the commit being built. */
function Example({ words, example, copy }: Readonly<{ words: Words["example"]; example: Content["example"]; copy: CopyWords }>) {
  return (
    <Split id="example" title={words.title} lead={words.lead}>
      <figure className="m-0">
        <CodeBlock code={example.code} language="rust" file="scope.rs" {...copy} />
        <figcaption className="mt-3 max-w-[70ch] text-caption text-fg-secondary">
          <a href={example.href} className="text-accent-text underline underline-offset-2 hover:text-fg">
            {example.source}
          </a>
        </figcaption>
      </figure>
    </Split>
  );
}

export default function Home({ locale }: Readonly<{ locale: Locale }>) {
  const { home: words, chrome } = getDictionary(locale);
  const copy = { copyLabel: chrome.copy, copiedLabel: chrome.copied };
  const content = homeContent(words, getDictionary("en").home, crates);
  const { title, crate, what, version, built, language } = words.crates;
  return (
    <Frame locale={locale}>
      <Hero words={words.hero} state={content.state} />
      <InstallLines label={words.install.label} content={content} copy={copy} />
      <Example words={words.example} example={content.example} copy={copy} />
      <Section id="crates" title={title}>
        <CrateRows locale={locale} words={{ title, crate, what, version }} rows={content.rows} />
        <p className="mt-4 mb-0 max-w-[70ch] text-caption text-fg-secondary">
          {built} <span>{language}</span>
        </p>
      </Section>
      <Section id="next" title={words.closing.title}>
        <ReadReference label={words.hero.action} />
        <State sentences={content.state} className="mt-5" />
      </Section>
    </Frame>
  );
}
