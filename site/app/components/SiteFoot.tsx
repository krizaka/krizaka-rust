import { format } from "@krizaka/i18n";
import { org } from "@krizaka/org";
import { SiteFooter, SiteFooterLink } from "@krizaka/ui/site-footer";
import { crates } from "@/lib/crates";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { CHANGELOG_URL, LICENSE_URL, REPOSITORY_URL, SITE_ID } from "@/lib/site";
import FamilyStrip from "./FamilyStrip";

/** The footer of the boards, three rows on a desktop: the family, this site's own links, the legal line of @krizaka/org with the
    version of the crates. */
export default function SiteFoot({ locale }: Readonly<{ locale: Locale }>) {
  const words = getDictionary(locale).footer;
  const own = [
    { label: words.source, href: REPOSITORY_URL },
    { label: format(words.license, { license: crates.license }), href: LICENSE_URL },
    { label: words.changelog, href: CHANGELOG_URL },
  ];
  return (
    <SiteFooter
      current={SITE_ID}
      variant="site"
      version={crates.version}
      className="kz-site-foot"
      config={{
        label: words.aria,
        columns: [],
        legal: {
          legalName: org.company.legalName,
          neq: org.company.neq,
          city: org.company.city,
          showVersion: true,
          versionHref: CHANGELOG_URL,
          links: org.footer.legal.map((link) => ({ label: link.label[locale], href: link.url[locale], external: true })),
        },
        social: org.links.social.map((account) => ({ id: account.id, label: account.label, href: account.url })),
      }}
    >
      <FamilyStrip words={words} />
      <nav aria-label={words.own} className="col-span-full min-w-0">
        <ul className="m-0 -mx-2 flex list-none flex-wrap gap-x-2 gap-y-0 p-0">
          {own.map((link) => (
            <li key={link.href}>
              <SiteFooterLink href={link.href} className="inline-flex min-h-11 min-w-11 items-center px-2">
                {link.label}
              </SiteFooterLink>
            </li>
          ))}
        </ul>
      </nav>
    </SiteFooter>
  );
}
