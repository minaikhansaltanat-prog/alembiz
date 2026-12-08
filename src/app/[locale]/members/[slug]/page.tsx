import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ArrowLeft, BadgeCheck, FlaskConical, Lock, MapPin } from "lucide-react";
import { LinkButton } from "@/components/ui/LinkButton";
import { Placeholder } from "@/components/ui/Placeholder";
import { demoMembers, memberBySlug } from "@/data/members";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { d } from "@/lib/css";
import { memberViewer } from "@/lib/members";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string; slug: string }>;

export function generateStaticParams() {
  return demoMembers.map((m) => ({ slug: m.slug }));
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale, slug } = await params;
  const t = await getTranslations("membersPage");
  return {
    title: t("demoName", { n: slug.replace("demo-", "") }),
    alternates: alternates(locale, `/members/${slug}`),
    robots: { index: false, follow: true },
  };
}

// TZ 5.4 member card: profile, clusters, offer/seek, projects, verification badge; contacts only through the platform.
export default async function MemberPage({ params }: { params: Params }) {
  const { locale, slug } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const raw = memberBySlug(slug);
  if (!raw) notFound();
  const t = await getTranslations("membersPage");
  const tt = loose(t);
  const projectName = loose(await getTranslations("home.ecosystem.flagships"));
  const view = await memberViewer(locale);
  const m = view(raw);
  const similar = demoMembers.filter((o) => o.cluster === raw.cluster && o.slug !== raw.slug).slice(0, 3).map(view);

  return (
    <>
      <section aria-labelledby="member-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 48px)", paddingBottom: 48 }}>
        <div className="shell">
          <Link href="/members" className="inline-flex items-center gap-2 text-sm font-semibold underline-offset-4 hover:underline">
            <ArrowLeft aria-hidden size={16} className="rtl-flip" /> {t("profile.back")}
          </Link>
          <div className="mt-8 flex flex-wrap items-center gap-6">
            <span aria-hidden className="avatar" data-size="lg" data-cluster={m.cluster}>
              {m.initials}
            </span>
            <div className="min-w-0">
              <h1 id="member-title" className="h2 rise-lift" style={d(60)}>
                {m.name}
              </h1>
              <p className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-base">
                <span>{m.kind}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin aria-hidden size={16} /> {m.place}
                </span>
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-2">
                <span className="tier-tag" data-tone={m.tier === "strategic" ? "gold" : m.tier === "corporate" ? "blue" : undefined}>
                  {m.tierLabel}
                </span>
                {m.verified ? (
                  <span className="inline-flex items-center gap-1 text-sm font-semibold">
                    <BadgeCheck aria-hidden size={16} /> {t("directory.verifiedShort")}
                  </span>
                ) : null}
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="section-y !pt-10">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <div className="grid content-start gap-6">
            <p className="demo-banner" role="note">
              <FlaskConical aria-hidden size={20} />
              <span>{t("demo")}</span>
            </p>
            <div className="card p-6">
              <h2 className="h4">{t("profile.about")}</h2>
              <p className="mt-3 text-base text-muted">
                <Placeholder what={t("profile.aboutTodo")} />
              </p>
            </div>
            <div className="card p-6">
              <h2 className="h4">{t("profile.focus")}</h2>
              <p className="mt-3 text-base font-semibold">{m.clusterLabel}</p>
              <ul className="mt-3 flex list-none flex-wrap gap-2 p-0">
                {m.directionLabels.map((l) => (
                  <li key={l} className="chip">
                    {l}
                  </li>
                ))}
              </ul>
              <h3 className="mt-6 text-sm font-semibold text-muted">{t("directory.community")}</h3>
              <ul className="mt-2 flex list-none flex-wrap gap-2 p-0">
                {m.communityLabels.map((l) => (
                  <li key={l} className="chip">
                    {l}
                  </li>
                ))}
              </ul>
            </div>
            <div className="grid gap-6 md:grid-cols-2">
              {(["offer", "seek"] as const).map((k) => (
                <div key={k} className="card p-6">
                  <h2 className="h4">{tt(`profile.${k}`)}</h2>
                  <p className="mt-3 text-base text-muted">
                    <Placeholder what={t("profile.aboutTodo")} />
                  </p>
                </div>
              ))}
            </div>
            <div className="card p-6">
              <h2 className="h4">{t("profile.projects")}</h2>
              {m.projects.length ? (
                <ul className="mt-3 flex list-none flex-wrap gap-2 p-0">
                  {m.projects.map((p) => (
                    <li key={p} className="chip">
                      {projectName(`${p}.name`)}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-3 text-base text-muted">{t("profile.noProjects")}</p>
              )}
              <h3 className="mt-6 text-sm font-semibold text-muted">{t("profile.awards")}</h3>
              <p className="mt-2 text-base text-muted">
                <Placeholder what={t("profile.aboutTodo")} />
              </p>
            </div>
          </div>

          <aside className="grid content-start gap-4" aria-label={t("profile.contactTitle")}>
            <div className="card p-6">
              <h2 className="h4 flex items-center gap-2">
                <Lock aria-hidden size={18} /> {t("profile.contactTitle")}
              </h2>
              <p className="mt-3 text-base text-muted">{t("profile.contactText")}</p>
              <div className="mt-5">
                <LinkButton href="/membership/apply" variant="primary" arrow>
                  {t("hero.primary")}
                </LinkButton>
              </div>
            </div>
            <div className="card p-6">
              <h2 className="h4 flex items-center gap-2">
                <BadgeCheck aria-hidden size={18} /> {t("profile.verifyTitle")}
              </h2>
              <p className="mt-3 text-base text-muted">{m.verified ? t("profile.verifyYes") : t("profile.verifyNo")}</p>
            </div>
          </aside>
        </div>
      </section>

      {similar.length ? (
        <section aria-labelledby="similar-title" className="band-tint section-y">
          <div className="shell">
            <h2 id="similar-title" className="h3">
              {t("profile.similar")}
            </h2>
            <ul className="mt-8 grid list-none gap-5 p-0 md:grid-cols-3">
              {similar.map((s) => (
                <li key={s.slug}>
                  <Link href={`/members/${s.slug}`} className="card card-link flex h-full items-start gap-4 p-6">
                    <span aria-hidden className="avatar" data-cluster={s.cluster}>
                      {s.initials}
                    </span>
                    <span className="min-w-0">
                      <span className="h4 block">{s.name}</span>
                      <span className="mt-1 block text-sm text-muted">
                        {s.kind} · {s.place}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </section>
      ) : null}
    </>
  );
}
