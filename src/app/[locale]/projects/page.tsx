import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Stethoscope } from "lucide-react";
import { flagshipIcons, groupIcons, ProjectCard } from "@/components/projects/ProjectCard";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { projectGroups, projectHref, projects } from "@/data/projects";
import { routing } from "@/i18n/routing";
import { d, rd } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("projects.meta");
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/projects"),
    openGraph: { title: t("title"), description: t("description"), url: `/${locale}/projects` },
  };
}

// Content plan 6.2: all club projects in seven groups, each card opens its mini-portal.
export default async function ProjectsPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("projects");
  const tt = loose(t);
  const groups = loose(await getTranslations("home.ecosystem.groups"));

  return (
    <>
      <section aria-labelledby="projects-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 56 }}>
        <div className="shell">
          <p className="eyebrow rise" style={d(40)}>
            {t("index.eyebrow")}
          </p>
          <h1 id="projects-title" className="h1 mt-4 max-w-4xl rise-lift" style={d(100)}>
            {t("index.title")}
          </h1>
          <p className="lead mt-5 max-w-2xl rise-lift" style={d(160)}>
            {t("index.lead")}
          </p>
          <nav aria-label={t("index.groupsLabel")} className="mt-9">
            <ul className="flex list-none flex-wrap gap-2.5 p-0">
              {projectGroups.map((g) => (
                <li key={g}>
                  <a href={`/${locale}/projects/${g}`} className="chip">
                    {groups(g)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      {projectGroups.map((g, gi) => {
        const list = projects.filter((p) => p.group === g).sort((a, b) => Number(!!b.flagship) - Number(!!a.flagship));
        return (
          <section key={g} id={g} aria-labelledby={`group-${g}`} className={`section-y scroll-mt-24 ${gi % 2 ? "band-tint" : ""}`}>
            <div className="shell">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <h2 id={`group-${g}`} className="h2">
                  {groups(g)}
                </h2>
                <p className="text-sm text-muted">{t("index.count", { n: list.length })}</p>
              </div>
              {g === "health" ? (
                <p className="demo-banner mt-6" role="note">
                  <Stethoscope aria-hidden size={20} />
                  <span>{t("index.healthNote")}</span>
                </p>
              ) : null}
              <ul className="mt-8 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-3">
                {list.map((p, i) => (
                  <li key={p.key} data-reveal style={rd((i % 3) * 80)}>
                    <ProjectCard
                      href={projectHref(p)}
                      name={tt(`items.${p.key}.name`)}
                      text={tt(`items.${p.key}.text`)}
                      status={p.status}
                      accent={`var(--cluster-${p.cluster})`}
                      Icon={p.flagship ? flagshipIcons[p.key as keyof typeof flagshipIcons] : groupIcons[g]}
                      open={t("index.open")}
                    />
                  </li>
                ))}
              </ul>
            </div>
          </section>
        );
      })}

      <section className="section-y !pt-0">
        <div className="shell">
          <StatusDisclaimer variant="block" className="max-w-3xl" />
        </div>
      </section>
    </>
  );
}
