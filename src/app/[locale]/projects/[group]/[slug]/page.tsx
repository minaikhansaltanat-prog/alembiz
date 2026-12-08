import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, FileLock2, Newspaper, Stethoscope, Users } from "lucide-react";
import { ProjectForm, type ProjectFormCopy } from "@/components/projects/ProjectForm";
import { Placeholder } from "@/components/ui/Placeholder";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { clusters } from "@/data/clusters";
import { projectBySlug, projectDirections, projectHref, projects } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { d, rd } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string; group: string; slug: string }>;

type PageCopy = {
  slogan: string;
  summary: string;
  problem: { title: string; items: string[] };
  solution: { text: string; is: string[]; isNot: string[] };
  how: { title: string; text: string }[];
  audiences: Record<string, string>;
  params: { label: string; value: string }[];
  roadmap: { stage: string; text: string }[];
  primaryCta: string;
};

const audienceKeys = ["person", "entrepreneur", "investor", "city", "partner"] as const;
const sectionKeys = ["problem", "solution", "how", "audiences", "params", "clusters", "team", "roadmap", "documents", "news", "contact"] as const;

export function generateStaticParams() {
  return projects.map((p) => ({ group: p.group, slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, group, slug } = await params;
  const p = projectBySlug(slug);
  if (!p || p.group !== group) return {};
  const t = loose(await getTranslations("projects"));
  const title = t(`items.${p.key}.name`);
  const description = t(`items.${p.key}.text`);
  return { title, description, alternates: alternates(locale, projectHref(p)), openGraph: { title, description, url: `/${locale}${projectHref(p)}` } };
}

// Content plan 6.1: one mini-portal template for every project, 12 blocks with a second-level navigation.
// Flagships have full texts from their source documents; the rest show the essence and the request form until the club supplies texts.
export default async function ProjectPage({ params }: { params: Params }) {
  const { locale, group, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const p = projectBySlug(slug);
  if (!p || p.group !== group) notFound();
  const t = await getTranslations("projects");
  const tt = loose(t);
  const raw = t.raw as (key: string) => unknown;
  const root = loose(await getTranslations());
  const page = p.flagship ? (raw(`pages.${p.key}`) as PageCopy) : null;
  const form = raw("form") as ProjectFormCopy;
  const directions = projectDirections[p.key] ?? [];
  const sections = page ? sectionKeys.filter((k) => (k === "params" ? page.params.length : k === "clusters" ? directions.length : true)) : (["contact"] as const);
  const name = tt(`items.${p.key}.name`);

  return (
    <>
      <section aria-labelledby="project-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 48px)", paddingBottom: 56 }}>
        <div className="shell">
          <Link href="/projects" className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
            <ArrowLeft aria-hidden size={16} className="rtl-flip" /> {t("template.breadcrumb")}
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <StatusBadge status={p.status} />
            <Link href={`/projects/${p.group}`} className="text-sm underline underline-offset-4">
              {root(`home.ecosystem.groups.${p.group}`)}
            </Link>
          </div>
          <h1 id="project-title" className="h1 mt-5 max-w-4xl rise-lift" style={d(60)}>
            {name}
          </h1>
          <p className="lead mt-5 max-w-3xl rise-lift" style={d(120)}>
            {page ? page.slogan : tt(`items.${p.key}.text`)}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <a href="#contact" className="btn btn-gold">
              {page ? page.primaryCta : tt(`items.${p.key}.cta`)}
            </a>
          </div>
          <p className="mt-6 text-sm opacity-80">
            {t("template.docs")} {p.docs}
          </p>
        </div>
      </section>

      {page ? (
        <nav aria-label={t("template.nav")} className="sticky z-20 border-b border-rule bg-canvas/95 backdrop-blur" style={{ top: "var(--header-h)" }}>
          <ul className="shell flex list-none gap-1 overflow-x-auto p-0 py-2">
            {sections.map((k) => (
              <li key={k} className="shrink-0">
                <a href={`#${k}`} className="inline-flex min-h-11 items-center rounded-full px-3.5 text-sm font-semibold hover:bg-surface-2">
                  {tt(`template.sections.${k}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      {p.group === "health" ? (
        <div className="shell pt-10">
          <p className="demo-banner" role="note">
            <Stethoscope aria-hidden size={20} />
            <span>{t("index.healthNote")}</span>
          </p>
        </div>
      ) : null}

      {page ? (
        <>
          <section id="problem" aria-labelledby="problem-title" className="section-y scroll-mt-40">
            <div className="shell grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
              <div>
                <p className="eyebrow">{t("template.sections.problem")}</p>
                <h2 id="problem-title" className="h2 mt-4">
                  {page.problem.title}
                </h2>
              </div>
              <ul className="grid list-none gap-3 p-0">
                {page.problem.items.map((x, i) => (
                  <li key={i} className="card p-5 text-base" data-reveal style={rd(i * 50)}>
                    {x}
                  </li>
                ))}
              </ul>
            </div>
          </section>

          <section id="solution" aria-labelledby="solution-title" className="band-tint section-y scroll-mt-40">
            <div className="shell">
              <p className="eyebrow">{t("template.sections.solution")}</p>
              <h2 id="solution-title" className="sr-only">
                {t("template.sections.solution")}
              </h2>
              <p className="lead mt-4 max-w-3xl">{page.solution.text}</p>
              <div className="mt-10 grid gap-5 md:grid-cols-2">
                <div className="card p-6">
                  <h3 className="h4">{t("template.solutionIs")}</h3>
                  <ul className="mt-4 grid list-disc gap-2 ps-5 text-base">
                    {page.solution.is.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div className="card p-6">
                  <h3 className="h4">{t("template.solutionIsNot")}</h3>
                  <ul className="mt-4 grid list-disc gap-2 ps-5 text-base text-muted">
                    {page.solution.isNot.map((x, i) => (
                      <li key={i}>{x}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          </section>

          <section id="how" aria-labelledby="how-title" className="section-y scroll-mt-40">
            <div className="shell">
              <h2 id="how-title" className="h2">
                {t("template.sections.how")}
              </h2>
              <ol className={`steps mt-10 ${page.how.length % 3 === 0 ? "lg:!grid-cols-3" : page.how.length === 4 ? "lg:!grid-cols-4" : ""}`}>
                {page.how.map((s, i) => (
                  <li key={i} className="card step" data-reveal style={rd(i * 60)}>
                    <span className="step__n">{i + 1}</span>
                    <h3 className="h4 mt-5">{s.title}</h3>
                    <p className="mt-2 text-base text-muted">{s.text}</p>
                  </li>
                ))}
              </ol>
            </div>
          </section>

          <section id="audiences" aria-labelledby="audiences-title" className="band-tint section-y scroll-mt-40">
            <div className="shell">
              <h2 id="audiences-title" className="h2">
                {t("template.sections.audiences")}
              </h2>
              <ul className="mt-10 grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-5">
                {audienceKeys.map((k, i) => (
                  <li key={k} className="card p-5" data-reveal style={rd(i * 50)}>
                    <h3 className="h4">{tt(`template.audiences.${k}`)}</h3>
                    <p className="mt-2 text-base text-muted">{page.audiences[k]}</p>
                  </li>
                ))}
              </ul>
            </div>
          </section>

          {page.params.length ? (
            <section id="params" aria-labelledby="params-title" className="section-y scroll-mt-40">
              <div className="shell">
                <h2 id="params-title" className="h2">
                  {t("template.sections.params")}
                </h2>
                <dl className="mt-8 grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule md:grid-cols-2">
                  {page.params.map((x, i) => (
                    <div key={i} className="bg-surface p-5 md:last:odd:col-span-2">
                      <dt className="text-sm text-muted">{x.label}</dt>
                      <dd className="mt-1 font-heading text-base font-semibold">{x.value}</dd>
                    </div>
                  ))}
                </dl>
                <p className="mt-4 text-sm text-muted">{t("template.paramsNote")}</p>
              </div>
            </section>
          ) : null}

          {directions.length ? (
            <section id="clusters" aria-labelledby="clusters-title" className="band-tint section-y scroll-mt-40">
              <div className="shell">
                <h2 id="clusters-title" className="h2">
                  {t("template.sections.clusters")}
                </h2>
                <p className="mt-4 max-w-3xl text-base text-muted">{t("template.clustersLead")}</p>
                <ul className="mt-8 flex list-none flex-wrap gap-2.5 p-0">
                  {directions.map((n) => {
                    const c = clusters.find((x) => n >= x.from && n <= x.to)!;
                    return (
                      <li key={n}>
                        <Link href={`/members?cluster=${c.id}&direction=${n}`} className="chip">
                          <span aria-hidden className="inline-block size-2.5 rounded-full" style={{ background: c.color }} />
                          {root(`taxonomy.directions.${n}`)}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            </section>
          ) : null}

          <section id="team" aria-labelledby="team-title" className="section-y scroll-mt-40">
            <div className="shell grid gap-8 md:grid-cols-2">
              <div>
                <h2 id="team-title" className="h3 flex items-center gap-3">
                  <Users aria-hidden size={24} /> {t("template.sections.team")}
                </h2>
                <p className="mt-4 text-base text-muted">
                  {t("template.teamText")} <Placeholder what={t("template.teamTodo")} />
                </p>
              </div>
              <div id="roadmap" className="scroll-mt-40">
                <h2 className="h3">{t("template.sections.roadmap")}</h2>
                <ol className="timeline mt-6">
                  {page.roadmap.map((s, i) => (
                    <li key={i}>
                      <h3 className="h4">{s.stage}</h3>
                      <p className="mt-1 text-base text-muted">{s.text}</p>
                    </li>
                  ))}
                </ol>
                <p className="mt-4 text-sm text-muted">{t("template.roadmapNote")}</p>
              </div>
            </div>
          </section>

          <section aria-label={`${t("template.sections.documents")}, ${t("template.sections.news")}`} className="band-tint section-y">
            <div className="shell grid gap-5 md:grid-cols-2">
              <div id="documents" className="card scroll-mt-40 p-6">
                <h2 className="h4 flex items-center gap-2">
                  <FileLock2 aria-hidden size={20} /> {t("template.sections.documents")}
                </h2>
                <p className="mt-3 text-base text-muted">{t("template.documentsText")}</p>
                <a href="#contact" className="mt-4 inline-block font-heading text-sm font-semibold text-link underline underline-offset-4">
                  {t("template.documentsCta")}
                </a>
              </div>
              <div id="news" className="card scroll-mt-40 p-6">
                <h2 className="h4 flex items-center gap-2">
                  <Newspaper aria-hidden size={20} /> {t("template.sections.news")}
                </h2>
                <p className="mt-3 text-base text-muted">{t("template.newsText")}</p>
              </div>
            </div>
          </section>
        </>
      ) : (
        <section aria-labelledby="summary-title" className="section-y !pb-0">
          <div className="shell max-w-3xl">
            <h2 id="summary-title" className="h3">
              {t("template.summaryTitle")}
            </h2>
            <p className="lead mt-4">{tt(`items.${p.key}.text`)}</p>
            <p className="mt-6 text-base text-muted">
              {t("template.preparing")} <Placeholder />
            </p>
          </div>
        </section>
      )}

      <section id="contact" aria-labelledby="contact-title" className="section-y scroll-mt-40">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <h2 id="contact-title" className="h2">
              {form.title}
            </h2>
            <p className="mt-4 text-base text-muted">{form.lead}</p>
            <StatusDisclaimer variant="block" className="mt-8" />
          </div>
          <ProjectForm target={`project:${p.slug}`} locale={locale} copy={form} />
        </div>
      </section>
    </>
  );
}
