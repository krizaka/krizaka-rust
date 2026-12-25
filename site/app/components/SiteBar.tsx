"use client";

import { ProductLogo } from "@krizaka/ui";
import { languageNames } from "@krizaka/ui/language-switch";
import { NavBar } from "@krizaka/ui/nav-bar";
import { Page } from "@krizaka/ui/page";
import { ThemeToggle } from "@krizaka/ui/theme";
import type { TranslationDictionary } from "@/lib/i18n";
import { homePath, LOCALES, type Locale } from "@/lib/locale";

type SiteBarProps = Readonly<{
  locale: Locale;
  name: string;
  words: TranslationDictionary["bar"];
  /** Where the API reference starts. */
  reference: string;
  repository: string;
}>;

/** The floating bar of the boards: the mark and the name, this site's own sections, the source, the theme and the language; on a phone,
    one menu. The other language of a page is its home: the site has no other page, and an unknown address has no translation. */
export default function SiteBar({ locale, name, words, reference, repository }: SiteBarProps) {
  const home = homePath(locale);
  const links = [
    { href: `${home}#installer`, label: words.start },
    { href: reference, label: words.reference },
  ];
  const languages = LOCALES.map((code) => ({ code, name: languageNames[code] ?? code, href: homePath(code) }));
  const theme = <ThemeToggle variant="ghost" label={words.theme} className="size-11" />;
  const language = <NavBar.Language label={words.language} current={locale} languages={languages} />;
  return (
    <Page className="kz-site-bar sticky top-3 z-40 pt-3">
      <NavBar.Root label={words.aria} compactAfter={false} className="max-w-none">
        <NavBar.Brand href={home} className="min-h-11">
          <ProductLogo id="krizaka" size={24} animated={false} aria-hidden="true" />
          {name}
        </NavBar.Brand>
        <NavBar.Items>
          {links.map((link) => (
            <NavBar.Link key={link.href} href={link.href} className="h-11">
              {link.label}
            </NavBar.Link>
          ))}
        </NavBar.Items>
        <NavBar.Actions>
          <span className="hidden items-center gap-1 md:inline-flex">
            <NavBar.Repo href={repository} label={words.githubAria} className="size-11" />
            {theme}
            {language}
          </span>
          <NavBar.Mobile openLabel={words.open} closeLabel={words.close}>
            {links.map((link) => (
              <NavBar.MobileLink key={link.href} href={link.href}>
                {link.label}
              </NavBar.MobileLink>
            ))}
            <NavBar.MobileLink href={repository}>{words.githubAria}</NavBar.MobileLink>
            <NavBar.MobilePreferences label={words.preferences}>
              {theme}
              {language}
            </NavBar.MobilePreferences>
          </NavBar.Mobile>
        </NavBar.Actions>
      </NavBar.Root>
    </Page>
  );
}
