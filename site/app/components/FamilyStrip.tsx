import { family } from "@krizaka/org";
import { type MarkId, ProductLogo } from "@krizaka/ui";
import type { TranslationDictionary } from "@/lib/i18n";
import { SITE_ID } from "@/lib/site";

type Member = (typeof family)[number];

/** The marks Krizaka UI draws (`ProductLogo`): a member of the family with one of these ids has a mark of its own. */
const MARKS: readonly MarkId[] = ["krizaka", "sovkora", "verikora", "folioviv", "kridoc", "agents"];
const hasMark = (member: Member): member is Member & { id: MarkId } => (MARKS as readonly string[]).includes(member.id);
/** The sites that wear the Krizaka mark. Krizaka Lab (`kind: "lab"`) is in neither row (krizaka-internal#8031, decision 12). */
const WEARS_THE_KRIZAKA_MARK: readonly string[] = ["blog", "library"];
/* Gap L13: @krizaka/org marks Krizaka Agents private, which keeps it out of `org.family`; its site is public (krizaka-internal#8031,
   decision 6). The strip reads the whole table and names the one member it shows against that flag. */
const SHOWN_BY_DECISION: readonly string[] = ["agents"];
const isShown = (member: Member) => member.visibility === "public" || SHOWN_BY_DECISION.includes(member.id);

const marked = family.filter(hasMark).filter(isShown);
const plain = family.filter((member) => !hasMark(member) && WEARS_THE_KRIZAKA_MARK.includes(member.kind) && isShown(member));

/** A member is linked by its public home, never by a repository. */
function homeOf(member: Member): string {
  if (!member.urls.site) throw new Error(`@krizaka/org gives ${member.id} no site`);
  return member.urls.site;
}

/* Each entry carries its own 8 px of side padding: a short name (« Blog ») still makes a 44 px target and the gaps stay even. */
const ITEM = "inline-flex min-h-11 min-w-11 items-center gap-2 px-2 text-body-sm";
const LINK = `${ITEM} rounded-sm text-fg-secondary no-underline hover:text-fg focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-ring`;

/* Gap S1 (it ends with krizaka-internal#8092): Krizaka UI has no family strip of marks. The six members that have a mark, in the org's
   order, then one line of text for the sites that wear the Krizaka mark; the site being read is plain ink. No status, no
   repository, no development host, no description. */
export default function FamilyStrip({ words }: Readonly<{ words: TranslationDictionary["footer"] }>) {
  return (
    <nav aria-label={words.family} className="col-span-full min-w-0" data-family-strip="">
      <ul className="m-0 -mx-2 flex list-none flex-wrap gap-x-3 gap-y-0 p-0">
        {marked.map((member) => (
          <li key={member.id}>
            <a href={homeOf(member)} className={LINK}>
              <ProductLogo id={member.id} size={20} animated={false} aria-hidden="true" />
              {member.name}
            </a>
          </li>
        ))}
      </ul>
      <ul className="m-0 -mx-2 flex list-none flex-wrap gap-x-2 gap-y-0 p-0">
        {plain.map((member) => (
          <li key={member.id}>
            {member.id === SITE_ID ? (
              <span aria-current="page" className={`${ITEM} text-fg`}>
                {member.name}
              </span>
            ) : (
              <a href={homeOf(member)} className={LINK}>
                {member.kind === "blog" ? words.blog : member.name}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
