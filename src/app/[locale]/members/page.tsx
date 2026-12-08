import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { FlaskConical } from "lucide-react";
import { Directory } from "@/components/members/Directory";
import { LinkButton } from "@/components/ui/LinkButton";
import { routing } from "@/i18n/routing";
import { d } from "@/lib/css";
import { KZ_MAP, kzOutline, kzPoints } from "@/lib/maps/kazakhstan";
import { memberViews } from "@/lib/members";
import { formOptions } from "@/lib/options";
import { alternates } from "@/lib/seo";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("membersPage.meta");
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/members"),
    // Demo records only: keep the catalog out of search results until real, consented profiles replace them.
    robots: { index: false, follow: true },
  };
}

// Content plan 8, TZ 5.4: member catalog with filters, Kazakhstan map and profile cards.
export default async function MembersPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("membersPage");
  const [members, opts] = await Promise.all([memberViews(locale), formOptions(locale)]);
  // Only countries that occur in the catalog, so no filter leads to an empty list by construction.
  const present = new Set(members.map((m) => m.country));
  const options = {
    clusters: opts.clusters,
    directions: opts.directions,
    communities: opts.communities,
    regions: opts.regions,
    countries: opts.countries.filter((c) => present.has(c.value)).map(({ value, label }) => ({ value, label })),
    tiers: opts.tiers,
    projects: opts.projects,
  };
  const labels = (t.raw as (key: string) => unknown)("directory") as Record<string, string>;

  return (
    <>
      <section aria-labelledby="members-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 56 }}>
        <div className="shell">
          <p className="eyebrow rise" style={d(40)}>
            {t("hero.eyebrow")}
          </p>
          <h1 id="members-title" className="h1 mt-4 rise-lift" style={d(100)}>
            {t("hero.title")}
          </h1>
          <p className="lead mt-5 max-w-2xl rise-lift" style={d(160)}>
            {t("hero.lead")}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/membership/apply" variant="gold" arrow>
              {t("hero.primary")}
            </LinkButton>
          </div>
        </div>
      </section>

      <section className="section-y !pt-10">
        <div className="shell grid gap-10">
          <p className="demo-banner" role="note">
            <FlaskConical aria-hidden size={20} />
            <span>{t("demo")}</span>
          </p>
          <Directory members={members} options={options} map={{ ...KZ_MAP, outline: kzOutline, points: kzPoints }} labels={labels} />
        </div>
      </section>

      <section aria-labelledby="members-cta-title" className="band-tint section-y">
        <div className="shell max-w-3xl">
          <h2 id="members-cta-title" className="h2">
            {t("cta.title")}
          </h2>
          <p className="lead mt-5">{t("cta.lead")}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            <LinkButton href="/membership/apply" variant="primary" arrow>
              {t("hero.primary")}
            </LinkButton>
            <LinkButton href="/membership#levels" variant="outline">
              {t("cta.levels")}
            </LinkButton>
          </div>
        </div>
      </section>
    </>
  );
}
