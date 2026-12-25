/* The languages of the site and the addresses in each: both have a prefix. No catalogue here, so a client component reads an address
   without carrying the words of every page. */

export const LOCALES = ["fr", "en"] as const;
export type Locale = (typeof LOCALES)[number];
/** The language of `/` and of an unknown address outside both prefixes: the French home was the root. */
export const ROOT_LOCALE: Locale = "fr";
/** The language a search engine shows a reader of neither (`x-default`). */
export const DEFAULT_LOCALE: Locale = "en";

export const homePath = (locale: Locale) => `/${locale}/`;
export const isLocale = (value: string): value is Locale => (LOCALES as readonly string[]).includes(value);
