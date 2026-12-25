import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import SiteRoot from "@/app/components/SiteRoot";
import { isLocale, LOCALES } from "@/lib/locale";

export const dynamicParams = false;
export const generateStaticParams = () => LOCALES.map((locale) => ({ locale }));

export default async function LocaleLayout({ params, children }: Readonly<{ params: Promise<{ locale: string }>; children: ReactNode }>) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  return <SiteRoot locale={locale}>{children}</SiteRoot>;
}
