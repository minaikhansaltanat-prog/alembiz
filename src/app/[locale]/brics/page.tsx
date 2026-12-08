import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Alembiz } from "@/components/brics/Alembiz";
import { Business } from "@/components/brics/Business";
import { Closing } from "@/components/brics/Closing";
import { Countries } from "@/components/brics/Countries";
import { Hero } from "@/components/brics/Hero";
import { History } from "@/components/brics/History";
import { Institutions } from "@/components/brics/Institutions";
import { Kazakhstan } from "@/components/brics/Kazakhstan";
import { Sources } from "@/components/brics/Sources";
import { What } from "@/components/brics/What";
import { htmlLang, routing } from "@/i18n/routing";
import { alternates } from "@/lib/seo";
import { siteUrl } from "@/lib/site";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("bricsPage.meta");
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/brics"),
    openGraph: { title: t("title"), description: t("description"), url: `/${locale}/brics` },
  };
}

// Section order follows the content plan (4.2): plain words -> map -> history -> bank -> Kazakhstan -> business -> ALEMBIZ -> sources.
export default async function BricsPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("bricsPage.meta");
  const nav = await getTranslations("nav");

  const pageLd = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    name: t("title"),
    description: t("description"),
    url: `${siteUrl}/${locale}/brics`,
    inLanguage: htmlLang[locale],
    isPartOf: { "@type": "WebSite", name: "ALEMBIZ", url: siteUrl },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ALEMBIZ", item: `${siteUrl}/${locale}` },
        { "@type": "ListItem", position: 2, name: nav("items.brics.label"), item: `${siteUrl}/${locale}/brics` },
      ],
    },
  };

  return (
    <>
      <Hero />
      <What />
      <Countries />
      <History />
      <Institutions />
      <Kazakhstan />
      <Business />
      <Alembiz />
      <Sources />
      <Closing />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(pageLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
