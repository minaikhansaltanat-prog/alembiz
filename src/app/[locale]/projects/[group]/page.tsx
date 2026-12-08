import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, Stethoscope } from "lucide-react";
import { flagshipIcons, groupIcons, ProjectCard } from "@/components/projects/ProjectCard";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { isProjectGroup, projectBySlug, projectGroups, projectHref, projectsOf } from "@/data/projects";
import { Link, redirect } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { d, rd } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string; group: string }>;

export function generateStaticParams() {
  return projectGroups.map((group) => ({ group }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, group } = await params;
  if (!isProjectGroup(group)) return {};
  const groups = loose(await getTranslations("home.ecosystem.groups"));
  const tt = loose(await getTranslations("projects"));
  const title = groups(group);
  const description = tt(`groupPage.leads.${group}`);
  return { title, description, alternates: alternates(locale, `/projects/${group}`), openGraph: { title, description, url: `/${locale}/projects/${group}` } };
}

// One page per project group (content plan 6.2): heading, short lead and a card for every project in the group.
// Old links of the form /projects/<project-slug> are sent to the canonical /projects/<group>/<project-slug>.
export default async function ProjectGroupPage({ params }: { params: Params }) {
  const { locale, group } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  if (!isProjectGroup(group)) {
    const legacy = projectBySlug(group);
    if (legacy) redirect({ href: projectHref(legacy), locale });
    notFound();
  }

  const t = await getTranslations("projects");
  const tt = loose(t);
  const groups = loose(await getTranslations("home.ecosystem.groups"));
  const list = projectsOf(group);

  return (
    <>
      <section aria-labelledby="group-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 56 }}>
        <div className="shell">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-gold-300 rise" style={d(20)}>
            <ArrowLeft aria-hidden size={16} className="rtl:rotate-180" />
            {t("groupPage.back")}
          </Link>
          <p className="eyebrow mt-6 rise" style={d(60)}>
            {t("index.eyebrow")}
          </p>
          <h1 id="group-title" className="h1 mt-4 max-w-4xl rise-lift" style={d(120)}>
            {groups(group)}
          </h1>
          <p className="lead mt-5 max-w-2xl rise-lift" style={d(180)}>
            {tt(`groupPage.leads.${group}`)}
          </p>
          <p className="mt-5 text-sm text-muted rise" style={d(240)}>
            {t("index.count", { n: list.length })}
          </p>
        </div>
      </section>

      <section className="section-y">
        <div className="shell">
          {group === "health" ? (
            <p className="demo-banner mb-8" role="note">
              <Stethoscope aria-hidden size={20} />
              <span>{t("index.healthNote")}</span>
            </p>
          ) : null}
          <ul className="grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-3">
            {list.map((p, i) => (
              <li key={p.key} data-reveal style={rd((i % 3) * 80)}>
                <ProjectCard
                  href={projectHref(p)}
                  name={tt(`items.${p.key}.name`)}
                  text={tt(`items.${p.key}.text`)}
                  status={p.status}
                  accent={`var(--cluster-${p.cluster})`}
                  Icon={p.flagship ? flagshipIcons[p.key as keyof typeof flagshipIcons] : groupIcons[group]}
                  open={t("index.open")}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="group-others" className="section-y band-tint !py-14">
        <div className="shell">
          <h2 id="group-others" className="eyebrow" data-reveal>
            {t("groupPage.others")}
          </h2>
          <ul className="mt-5 flex list-none flex-wrap gap-2.5 p-0" data-reveal>
            {projectGroups
              .filter((g) => g !== group)
              .map((g) => (
                <li key={g}>
                  <Link href={`/projects/${g}`} className="chip">
                    {groups(g)}
                  </Link>
                </li>
              ))}
          </ul>
          <StatusDisclaimer variant="block" className="mt-10 max-w-3xl" />
        </div>
      </section>
    </>
  );
}
