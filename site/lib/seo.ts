/* Canonical address, alternates, Open Graph and JSON-LD of a home. Each is canonical to itself in its own language and names the other
   one; `x-default` is the English one. */

import type { Metadata } from "next";
import { crates } from "./crates";
import { getDictionary } from "./i18n";
import { DEFAULT_LOCALE, homePath, LOCALES, type Locale } from "./locale";
import { KRIZAKA_URL, REPOSITORY_URL, SITE_NAME, SITE_URL } from "./site";
import { SHARE_SIZE } from "./share";

export const homeUrl = (locale: Locale) => `${SITE_URL}${homePath(locale)}`;

/** The homes a search engine is told of, by language. */
export const HOMES = { ...Object.fromEntries(LOCALES.map((locale) => [locale, homeUrl(locale)])), "x-default": homeUrl(DEFAULT_LOCALE) };

const SCHEMES = ["light", "dark"] as const;
/** The official small mark, in the drawing of the system's theme. */
export const ICONS: Metadata["icons"] = {
  icon: SCHEMES.map((scheme) => ({ url: `/marks/krizaka-small-${scheme}.svg`, type: "image/svg+xml", media: `(prefers-color-scheme: ${scheme})` })),
};

const OPEN_GRAPH_LOCALE: Record<Locale, string> = { fr: "fr_CA", en: "en_CA" };

export function homeMetadata(locale: Locale): Metadata {
  const { promise: title, lead: description } = getDictionary(locale).home.hero;
  const url = homeUrl(locale);
  const image = { url: `${url}share.png`, ...SHARE_SIZE, alt: `${SITE_NAME}. ${title}` };
  return {
    title: { absolute: title },
    description,
    metadataBase: new URL(SITE_URL),
    alternates: { canonical: url, languages: HOMES },
    openGraph: {
      type: "website",
      siteName: SITE_NAME,
      title,
      description,
      url,
      locale: OPEN_GRAPH_LOCALE[locale],
      alternateLocale: LOCALES.filter((other) => other !== locale).map((other) => OPEN_GRAPH_LOCALE[other]),
      images: [image],
    },
    twitter: { card: "summary_large_image", title, description, images: [image.url] },
    icons: ICONS,
  };
}

/** The Krizaka Organization, defined by www.krizaka.com: every JSON-LD node of the family points back to it. */
const PUBLISHER = { "@type": "Organization", "@id": `${KRIZAKA_URL}/#organization`, name: "Krizaka", url: KRIZAKA_URL };

/** The site and the source code it documents, both published by Krizaka. */
export function homeJsonLd(locale: Locale) {
  const { lead: description } = getDictionary(locale).home.hero;
  const website = { "@id": `${SITE_URL}/#website` };
  return [
    { "@context": "https://schema.org", "@type": "WebSite", ...website, url: homeUrl(locale), name: SITE_NAME, description, inLanguage: LOCALES, publisher: PUBLISHER },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareSourceCode",
      "@id": `${SITE_URL}/#source`,
      name: SITE_NAME,
      url: homeUrl(locale),
      description,
      codeRepository: REPOSITORY_URL,
      programmingLanguage: "Rust",
      version: crates.version,
      runtimePlatform: `Tauri ${crates.tauriVersion}`,
      license: `https://spdx.org/licenses/${crates.license}.html`,
      isPartOf: website,
      publisher: PUBLISHER,
    },
  ];
}
