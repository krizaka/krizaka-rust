import { org } from "@krizaka/org";
import { ProductLogo } from "@krizaka/ui";
import { SiteFooter } from "@krizaka/ui/site-footer";
import { siteFooterConfig } from "@krizaka/ui/site-footer/config";
import { familyLabels } from "@krizaka/ui/sites";
import { format } from "@krizaka/i18n";
import { crates } from "@/lib/crates";
import { getDictionary } from "@/lib/i18n";
import type { Locale } from "@/lib/locale";
import { CHANGELOG_URL, LICENSE_URL, REPOSITORY_URL, SITE_ID } from "@/lib/site";

/** The footer every Krizaka site shares: the family, this site's own links, the legal line of @krizaka/org with the crates' version. */
export default function SiteFoot({ locale }: Readonly<{ locale: Locale }>) {
  const words = getDictionary(locale).footer;
  return (
    <SiteFooter
      current={SITE_ID}
      variant="site"
      version={crates.version}
      labels={familyLabels[locale]}
      config={siteFooterConfig(org, {
        labels: familyLabels[locale],
        mark: ProductLogo,
        version: { href: CHANGELOG_URL },
        links: {
          label: words.own,
          items: [
            { label: words.source, href: REPOSITORY_URL, external: true },
            { label: format(words.license, { license: crates.license }), href: LICENSE_URL, external: true },
            { label: words.changelog, href: CHANGELOG_URL, external: true },
          ],
        },
      })}
    />
  );
}
