import { crates } from "@/lib/crates";
import { homeContent } from "@/lib/home";
import { getDictionary } from "@/lib/i18n";
import { homeUrl } from "@/lib/seo";
import { CHANGELOG_URL, KRIZAKA_URL, REPOSITORY_URL, SITE_NAME, SITE_URL } from "@/lib/site";

export const dynamic = "force-static";

/* The site for an assistant (llmstxt.org): what it is, its pages, the source. In English, from the words of the home. */
export function GET() {
  const { home } = getDictionary("en");
  const { rows, state } = homeContent(home, home, crates);
  const text = `# ${SITE_NAME}

> ${home.hero.promise} ${home.hero.lead} ${state.join(" ")} Version ${crates.version}, Rust ${crates.rustVersion} or later, ${crates.license}. An open-source project of [Krizaka](${KRIZAKA_URL}).

## Pages

- [Home, in English](${homeUrl("en")}): the lines to install, an example, the two crates
- [Home, in French](${homeUrl("fr")}): the same page

## API reference, in English

${rows.map((row) => `- [${row.name}](${SITE_URL}${row.href}): ${row.what}`).join("\n")}

## Source

- [Repository](${REPOSITORY_URL})
- [Changelog](${CHANGELOG_URL})
`;
  return new Response(text, { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
