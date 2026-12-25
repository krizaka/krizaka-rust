import type { ReactNode } from "react";
import { appearance } from "@krizaka/tokens";
import { cn } from "@krizaka/ui/cn";
import { SkipLink } from "@krizaka/ui/skip-link";
import { ThemeProvider, ThemeScript } from "@krizaka/ui/theme";
import { crates } from "@/lib/crates";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { REPOSITORY_URL, referencePath, SITE_NAME } from "@/lib/site";
import { textFace, titleFace } from "../fonts";
import SiteBar from "./SiteBar";
import SiteFoot from "./SiteFoot";
import "../globals.css";

/** Where the skip link leads: the content of the page, past the bar. */
export const CONTENT = "content";
/** Where the API reference starts: the page of the first crate. */
export const REFERENCE = referencePath(crates.crates[0].doc);

/** The ground of the page in each theme, for the browser's own bar: a meta cannot read a token of the stylesheet. */
const GROUNDS = appearance.themes.flatMap(({ id, preview }) => ((id === "light" || id === "dark") && preview ? [{ scheme: id, colour: preview.surface0 }] : []));

type SiteRootProps = Readonly<{ locale: Locale; head?: ReactNode; children: ReactNode }>;

/* The document of one language in the product register: its two faces, no brand class, and the theme of the system unless the reader
   chose one (`kz-theme`, no flash). */
export default function SiteRoot({ locale, head, children }: SiteRootProps) {
  return (
    <html lang={locale} data-surface="product" className={cn(textFace.variable, titleFace.variable)} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <ThemeScript defaultMode="system" />
        {GROUNDS.map(({ scheme, colour }) => (
          <meta key={scheme} name="theme-color" media={`(prefers-color-scheme: ${scheme})`} content={colour} />
        ))}
        {head}
      </head>
      <body>
        <ThemeProvider defaultMode="system">{children}</ThemeProvider>
      </body>
    </html>
  );
}

/** The bar with its words. */
export function Top({ locale }: Readonly<{ locale: Locale }>) {
  return <SiteBar locale={locale} name={SITE_NAME} words={getDictionary(locale).bar} reference={REFERENCE} repository={REPOSITORY_URL} />;
}

/** The frame of the boards around a page: the skip link, the bar, the content, the footer (app/global-not-found.tsx has one per
    language). */
export function Frame({ locale, children }: Readonly<{ locale: Locale; children: ReactNode }>) {
  return (
    <>
      <SkipLink href={`#${CONTENT}`}>{getDictionary(locale).bar.skip}</SkipLink>
      <Top locale={locale} />
      <main id={CONTENT}>{children}</main>
      <SiteFoot locale={locale} />
    </>
  );
}
