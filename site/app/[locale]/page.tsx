import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Home from "@/app/components/Home";
import { jsonLd } from "@/lib/json-ld";
import { isLocale } from "@/lib/locale";
import { homeJsonLd, homeMetadata } from "@/lib/seo";

type PageProps = Readonly<{ params: Promise<{ locale: string }> }>;

async function localeOf({ params }: PageProps) {
  const { locale } = await params;
  return isLocale(locale) ? locale : notFound();
}

export const generateMetadata = async (props: PageProps): Promise<Metadata> => homeMetadata(await localeOf(props));

export default async function HomePage(props: PageProps) {
  const locale = await localeOf(props);
  return (
    <>
      {homeJsonLd(locale).map((node) => (
        <script key={node["@type"]} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(node) }} />
      ))}
      <Home locale={locale} />
    </>
  );
}
