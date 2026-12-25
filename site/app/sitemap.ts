import type { MetadataRoute } from "next";
import { LOCALES } from "@/lib/locale";
import { HOMES, homeUrl } from "@/lib/seo";

export const dynamic = "force-static";

/* The two homes, each naming the other and the default, dated by the build. The API reference stays out: the page of each crate links to
   all of its pages. */
export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();
  return LOCALES.map((locale) => ({ url: homeUrl(locale), lastModified, alternates: { languages: HOMES } }));
}
