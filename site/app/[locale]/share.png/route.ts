import { getDictionary } from "@/lib/i18n";
import { isLocale, LOCALES } from "@/lib/locale";
import { shareImage } from "@/lib/share";

/* The share image of a home (/fr/share.png, /en/share.png), a file written at build. */
export const dynamic = "force-static";
export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export async function GET(_request: Request, { params }: Readonly<{ params: Promise<{ locale: string }> }>) {
  const { locale } = await params;
  return isLocale(locale) ? shareImage(getDictionary(locale).home.hero.promise) : new Response(null, { status: 404 });
}
