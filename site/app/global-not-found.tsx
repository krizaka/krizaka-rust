import type { Metadata } from "next";
import { SkipLink } from "@krizaka/ui/skip-link";
import { getDictionary } from "@/lib/i18n";
import { LOCALES, ROOT_LOCALE } from "@/lib/locale";
import { ICONS } from "@/lib/seo";
import { SITE_NAME } from "@/lib/site";
import Missing from "./components/Missing";
import SiteFoot from "./components/SiteFoot";
import SiteRoot, { CONTENT, Top } from "./components/SiteRoot";

/* The page of an unknown address. A static host serves one 404.html for the site, so it holds both languages, each in its own frame:
   the address says which one is shown, before the first paint (`data-address`, globals.css). Without JavaScript both messages are
   shown, in the French frame. */
export const metadata: Metadata = { title: `404 · ${SITE_NAME}`, robots: { index: false }, icons: ICONS };

/** The address's prefix picks the language; outside both prefixes, the language of `/`. */
const PICK_LANGUAGE = `(function(d){var prefix=location.pathname.split("/")[1];d.lang=${JSON.stringify(LOCALES)}.includes(prefix)?prefix:"${ROOT_LOCALE}";d.dataset.address=d.lang})(document.documentElement)`;

export default function GlobalNotFound() {
  return (
    <SiteRoot locale={ROOT_LOCALE} head={<script dangerouslySetInnerHTML={{ __html: PICK_LANGUAGE }} />}>
      <SkipLink href={`#${CONTENT}`}>
        {LOCALES.map((locale) => (
          <span key={locale} lang={locale} data-frame={locale}>
            {getDictionary(locale).bar.skip}
          </span>
        ))}
      </SkipLink>
      {LOCALES.map((locale) => (
        <div key={locale} lang={locale} data-frame={locale} className="contents">
          <Top locale={locale} />
        </div>
      ))}
      <main id={CONTENT}>
        {LOCALES.map((locale) => (
          <div key={locale} lang={locale} data-message={locale}>
            <Missing locale={locale} />
          </div>
        ))}
      </main>
      {LOCALES.map((locale) => (
        <div key={locale} lang={locale} data-frame={locale} className="contents">
          <SiteFoot locale={locale} />
        </div>
      ))}
    </SiteRoot>
  );
}
