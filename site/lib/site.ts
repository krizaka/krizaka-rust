/* Where the site is, and where it points: read from @krizaka/org, never written here. The words are messages. */
import { family } from "@krizaka/org";

export const SITE_ID = "rust";

function memberOf(id: string) {
  const member = family.find((one) => one.id === id);
  if (!member?.urls.site) throw new Error(`@krizaka/org gives ${id} no site`);
  return { name: member.name, site: member.urls.site, repository: member.urls.repo };
}

const library = memberOf(SITE_ID);
if (!library.repository) throw new Error("@krizaka/org gives Krizaka Rust no repository");

export const SITE_NAME = library.name;
export const SITE_URL = library.site;
export const REPOSITORY_URL = library.repository;
export const LICENSE_URL = `${REPOSITORY_URL}/blob/main/LICENSE`;
export const CHANGELOG_URL = `${REPOSITORY_URL}/blob/main/CHANGELOG.md`;
export const KRIZAKA_URL = memberOf("krizaka").site;

/** The reference of a crate, at the address cargo doc gives it. */
export const referencePath = (doc: string) => `/${doc}/index.html`;
