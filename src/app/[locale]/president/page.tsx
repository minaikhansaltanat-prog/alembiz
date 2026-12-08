import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CalendarClock, FileDown, FileText, PlayCircle, Quote, ScrollText } from "lucide-react";
import { flagshipIcons, ProjectCard } from "@/components/projects/ProjectCard";
import { ArrowLink, LinkButton } from "@/components/ui/LinkButton";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { flagships } from "@/data/projects";
import { htmlLang, routing } from "@/i18n/routing";
import { d, rd } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string }>;

// Content plan 5. Only facts backed by signed documents; every one names its document and waits for its scan.
const activity = ["maksm", "hyperion", "forum", "memorandum"] as const;
// Chronology in date order. Earlier years (2019) need the client's consent first, so they are not shown.
const chronology = ["memorandum", "forum", "maksm", "hyperion"] as const;
const formula = ["idea", "technology", "market", "partner", "project", "result"] as const;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("presidentPage.meta");
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/president"),
    openGraph: { title: t("title"), description: t("description"), url: `/${locale}/president`, type: "profile" },
  };
}

export default async function PresidentPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("presidentPage");
  const tt = loose(t);
  const common = await getTranslations("common");
  const eco = await getTranslations("home.ecosystem");
  const nav = await getTranslations("nav");

  const personLd = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${siteUrl}/${locale}/president`,
    inLanguage: htmlLang[locale],
    mainEntity: {
      "@type": "Person",
      name: t("name"),
      jobTitle: t("role"),
      worksFor: { "@type": "Organization", name: "ALEMBIZ", url: siteUrl },
    },
    breadcrumb: {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "ALEMBIZ", item: `${siteUrl}/${locale}` },
        { "@type": "ListItem", position: 2, name: nav("items.about.links.president"), item: `${siteUrl}/${locale}/president` },
      ],
    },
  };

  return (
    <>
      {/* TZ 7.5: the president page is light (Paper), with the portrait and a Playfair quote. */}
      <section aria-labelledby="president-title" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 72 }}>
        <div className="shell grid items-center gap-10 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)] lg:gap-16">
          <div className="rise-lift" style={d(40)}>
            <div
              className="relative flex aspect-[4/5] items-end overflow-hidden rounded-[28px] border border-rule-strong p-5 shadow-pop"
              style={{ background: "radial-gradient(80% 60% at 70% 20%, rgb(127 153 212 / 0.45), transparent 70%), linear-gradient(160deg, #172852 0%, #0f1e45 100%)" }}
              role="img"
              aria-label={t("photoAlt")}
            >
              <span aria-hidden className="absolute inset-0 grid place-items-center font-heading text-[7rem] font-extrabold tracking-tight text-white/10">
                {t("initials")}
              </span>
              <span className="on-dark relative">
                <Placeholder what={t("photoAlt")} />
              </span>
            </div>
          </div>
          <div>
            <p className="eyebrow rise" style={d(80)}>
              {t("hero.eyebrow")}
            </p>
            <h1 id="president-title" className="h1 mt-4 rise-lift" style={d(140)}>
              {t("name")}
            </h1>
            <p className="lead mt-4 rise-lift" style={d(200)}>
              {t("role")}
            </p>
            <figure className="mt-9 rise-lift" style={d(280)}>
              <Quote aria-hidden size={34} strokeWidth={1.4} className="text-gold-ink" />
              <blockquote className="quote mt-3 font-quote text-2xl italic leading-snug md:text-[1.9rem]">
                <p>{t("quote")}</p>
              </blockquote>
              <figcaption className="mt-4 flex items-center gap-3 text-sm text-muted">
                <span aria-hidden className="h-px w-6 bg-gold-500" />
                {t("name")}
              </figcaption>
            </figure>
            <div className="mt-10 flex flex-wrap gap-3 rise" style={d(360)}>
              <LinkButton href="/membership/apply" variant="gold" arrow>
                {common("join")}
              </LinkButton>
              <LinkButton href="/membership/apply" variant="outline">
                {t("cta.meeting")}
              </LinkButton>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="activity-title" className="band-tint section-y">
        <div className="shell">
          <SectionHead eyebrow={t("activity.eyebrow")} title={t("activity.title")} id="activity-title" lead={t("activity.lead")} />
          <ul className="mt-10 grid list-none gap-4 p-0 md:grid-cols-2">
            {activity.map((key, i) => (
              <li key={key} className="card flex flex-col gap-2 border-s-4 border-s-gold-500 p-6 md:p-7" data-reveal style={rd(i * 60)}>
                <p className="font-heading text-sm font-semibold text-gold-ink">{tt(`facts.${key}.date`)}</p>
                <h3 className="h4">{tt(`facts.${key}.text`)}</h3>
                <p className="text-base text-muted">{tt(`facts.${key}.source`)}</p>
                <p className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-sm text-muted">
                  <ScrollText aria-hidden size={16} />
                  {t("activity.scan")} <Placeholder what={t("activity.scan")} />
                </p>
              </li>
            ))}
          </ul>
          <StatusDisclaimer variant="block" className="mt-10 max-w-3xl" />
        </div>
      </section>

      <section aria-labelledby="vision-title" className="section-y">
        <div className="shell">
          <SectionHead eyebrow={t("vision.eyebrow")} title={t("vision.title")} id="vision-title" lead={t("vision.lead")} />
          <ol className="chain mt-10" aria-label={t("vision.formulaLabel")} data-reveal>
            {formula.map((k) => (
              <li key={k}>
                <span>{tt(`vision.formula.${k}`)}</span>
              </li>
            ))}
          </ol>
          <div className="mt-12 grid gap-5 md:grid-cols-2">
            {(["clusters", "system"] as const).map((k, i) => (
              <div key={k} className="card p-7" data-reveal style={rd(i * 70)}>
                <p className="font-heading text-3xl font-extrabold leading-tight text-gold-ink md:text-4xl">{tt(`vision.cards.${k}.figure`)}</p>
                <h3 className="h4 mt-3">{tt(`vision.cards.${k}.title`)}</h3>
                <p className="mt-2 text-base text-muted">{tt(`vision.cards.${k}.text`)}</p>
              </div>
            ))}
          </div>
          <div className="mt-8" data-reveal>
            <ArrowLink href="/about/clusters">{t("vision.cta")}</ArrowLink>
          </div>
        </div>
      </section>

      <section aria-labelledby="chronology-title" className="band-tint section-y">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-16">
          <SectionHead eyebrow={t("chronology.eyebrow")} title={t("chronology.title")} id="chronology-title" lead={t("chronology.lead")} />
          <ol className="timeline" data-reveal>
            {chronology.map((key) => (
              <li key={key}>
                <p className="font-heading text-sm font-semibold text-gold-ink">{tt(`facts.${key}.date`)}</p>
                <p className="mt-1 text-base">{tt(`facts.${key}.short`)}</p>
              </li>
            ))}
            <li>
              <p className="font-heading text-sm font-semibold text-gold-ink">2026</p>
              <p className="mt-1 flex flex-wrap items-center gap-2 text-base">
                {t("chronology.next")} <Placeholder what={common("todoConfirm")} />
              </p>
            </li>
          </ol>
        </div>
      </section>

      <section aria-labelledby="projects-title" className="section-y">
        <div className="shell">
          <SectionHead eyebrow={t("projects.eyebrow")} title={t("projects.title")} id="projects-title" lead={t("projects.lead")} />
          <ul className="mt-10 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-3">
            {flagships.map((f, i) => (
              <li key={f.key} data-reveal style={rd((i % 3) * 80)}>
                <ProjectCard
                  href={`/projects/${f.slug}`}
                  name={eco(`flagships.${f.key}.name`)}
                  text={eco(`flagships.${f.key}.text`)}
                  status={f.status}
                  accent={f.accent}
                  Icon={flagshipIcons[f.key]}
                  open={eco("open")}
                />
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-labelledby="media-title" className="band-tint section-y">
        <div className="shell">
          <SectionHead eyebrow={t("media.eyebrow")} title={t("media.title")} id="media-title" lead={t("media.lead")} />
          <div className="mt-10 grid gap-5 lg:grid-cols-[minmax(0,7fr)_minmax(0,5fr)]">
            <div
              className="band-navy on-dark grain relative flex aspect-video flex-col items-center justify-center gap-4 overflow-hidden rounded-[22px] p-6 text-center"
              data-reveal
            >
              <PlayCircle aria-hidden size={56} strokeWidth={1.3} className="text-gold-300" />
              <p className="font-heading text-lg font-semibold">{t("media.video.title")}</p>
              <p className="max-w-md text-sm text-muted">{t("media.video.text")}</p>
              <Placeholder what={t("media.video.title")} />
            </div>
            <ul className="grid list-none gap-4 p-0">
              {(
                [
                  { key: "bio", Icon: FileText },
                  { key: "presskit", Icon: FileDown },
                  { key: "meeting", Icon: CalendarClock },
                ] as const
              ).map(({ key, Icon }, i) => (
                <li key={key} className="card flex gap-4 p-6" data-reveal style={rd(i * 60)}>
                  <Icon aria-hidden size={26} strokeWidth={1.6} className="mt-0.5 shrink-0 text-link" />
                  <div>
                    <h3 className="h4">{tt(`media.items.${key}.title`)}</h3>
                    <p className="mt-1.5 text-base text-muted">{tt(`media.items.${key}.text`)}</p>
                    <p className="mt-3">
                      <Placeholder what={tt(`media.items.${key}.title`)} />
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section aria-labelledby="president-cta-title" className="band-navy on-dark grain section-y">
        <div className="shell">
          <div className="max-w-3xl" data-reveal>
            <h2 id="president-cta-title" className="h2">
              {t("cta.title")}
            </h2>
            <p className="lead mt-5">{t("cta.lead")}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <LinkButton href="/membership/apply" variant="gold" arrow>
                {common("join")}
              </LinkButton>
              <LinkButton href="/membership/apply" variant="outline">
                {t("cta.meeting")}
              </LinkButton>
            </div>
          </div>
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
