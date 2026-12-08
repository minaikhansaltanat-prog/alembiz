import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { Camera, Download, Film, Newspaper, Rss } from "lucide-react";
import { ProjectForm, type ProjectFormCopy } from "@/components/projects/ProjectForm";
import { Placeholder } from "@/components/ui/Placeholder";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { d } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string }>;

const anchors = ["news", "video", "photo", "presskit", "accreditation"] as const;
const videos = ["image", "president", "explainer", "projects"] as const;
const logos = [
  { key: "logoFull", href: "/brand/logo-full.svg" },
  { key: "logoLockup", href: "/brand/logo-lockup.svg" },
  { key: "logoMark", href: "/brand/logo-mark.svg" },
] as const;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("mediaPage");
  return {
    title: t("meta.title"),
    description: t("meta.description"),
    alternates: { ...alternates(locale, "/media"), types: { "application/rss+xml": `/${locale}/media/rss.xml` } },
  };
}

// TZ 5.9 media centre: news with tags, video, photo galleries, press kit, media request form, RSS.
// TODO(client): news, videos and photos come from the CMS (step 6); until the first items exist each block shows its empty state.
export default async function MediaPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("mediaPage");
  const tt = loose(t);
  const base = ((await getTranslations("projects")).raw as (key: string) => unknown)("form") as ProjectFormCopy;
  const form = { ...base, ...((t.raw as (key: string) => unknown)("form") as Partial<ProjectFormCopy>) };

  return (
    <>
      <section aria-labelledby="media-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 56 }}>
        <div className="shell">
          <p className="eyebrow rise" style={d(40)}>
            {t("hero.eyebrow")}
          </p>
          <h1 id="media-title" className="h1 mt-4 max-w-4xl rise-lift" style={d(100)}>
            {t("hero.title")}
          </h1>
          <p className="lead mt-5 max-w-2xl rise-lift" style={d(160)}>
            {t("hero.lead")}
          </p>
          <nav aria-label={t("anchors.label")} className="mt-9">
            <ul className="flex list-none flex-wrap gap-2.5 p-0">
              {anchors.map((a) => (
                <li key={a}>
                  <a href={`#${a}`} className="chip">
                    {tt(`anchors.${a}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <section id="news" aria-labelledby="news-title" className="section-y scroll-mt-24">
        <div className="shell">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="news-title" className="h2 flex items-center gap-3">
              <Newspaper aria-hidden size={28} /> {t("news.title")}
            </h2>
            <a href={`/${locale}/media/rss.xml`} className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-link underline underline-offset-4">
              <Rss aria-hidden size={16} /> {t("news.rss")}
            </a>
          </div>
          <p className="mt-8 rounded-2xl border border-dashed border-rule-strong p-8 text-center text-base text-muted">{t("news.empty")}</p>
          <p className="mt-4 text-sm text-muted">{t("news.tags")}</p>
        </div>
      </section>

      <section id="video" aria-labelledby="video-title" className="band-tint section-y scroll-mt-24">
        <div className="shell">
          <h2 id="video-title" className="h2 flex items-center gap-3">
            <Film aria-hidden size={28} /> {t("video.title")}
          </h2>
          <p className="mt-4 max-w-3xl text-base text-muted">{t("video.lead")}</p>
          <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {videos.map((k) => (
              <li key={k} className="card flex flex-col gap-3 p-5">
                <span aria-hidden className="grid aspect-video place-items-center rounded-xl bg-surface-2 text-muted">
                  <Film size={32} strokeWidth={1.5} />
                </span>
                <h3 className="h4">{tt(`video.items.${k}`)}</h3>
                <Placeholder what={t("video.todo")} />
              </li>
            ))}
          </ul>
          <p className="mt-6">
            <Link href="/brics#video" className="font-heading text-sm font-semibold text-link underline underline-offset-4">
              {t("video.bricsLink")} →
            </Link>
          </p>
        </div>
      </section>

      <section id="photo" aria-labelledby="photo-title" className="section-y scroll-mt-24">
        <div className="shell">
          <h2 id="photo-title" className="h2 flex items-center gap-3">
            <Camera aria-hidden size={28} /> {t("photo.title")}
          </h2>
          <p className="mt-4 text-base text-muted">
            {t("photo.text")} <Placeholder what={t("photo.todo")} />
          </p>
        </div>
      </section>

      <section id="presskit" aria-labelledby="presskit-title" className="band-tint section-y scroll-mt-24">
        <div className="shell">
          <h2 id="presskit-title" className="h2">
            {t("presskit.title")}
          </h2>
          <p className="mt-4 max-w-3xl text-base text-muted">{t("presskit.lead")}</p>
          <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {logos.map((l) => (
              <li key={l.key} className="card flex flex-col gap-4 p-5">
                <span className="grid h-36 place-items-center rounded-xl bg-white p-4">
                  {/* eslint-disable-next-line @next/next/no-img-element -- vector logo previews */}
                  <img src={l.href} alt="" className="max-h-full max-w-full" loading="lazy" width={160} height={120} />
                </span>
                <a href={l.href} download className="inline-flex items-center gap-2 font-heading text-sm font-semibold text-link underline underline-offset-4">
                  <Download aria-hidden size={16} /> {tt(`presskit.${l.key}`)}
                </a>
              </li>
            ))}
          </ul>
          <ul className="mt-6 flex list-none flex-wrap gap-x-8 gap-y-3 p-0 text-base">
            <li>
              <Link href="/president" className="font-semibold text-link underline underline-offset-4">
                {t("presskit.bio")}
              </Link>
            </li>
            <li>
              {t("presskit.photos")} <Placeholder what={t("presskit.photosTodo")} />
            </li>
          </ul>
        </div>
      </section>

      <section id="accreditation" aria-labelledby="accreditation-title" className="section-y scroll-mt-24">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <h2 id="accreditation-title" className="h2">
              {t("accreditation.title")}
            </h2>
            <p className="mt-4 text-base text-muted">{t("accreditation.lead")}</p>
            <StatusDisclaimer variant="block" className="mt-8" />
          </div>
          <ProjectForm target="media:press" locale={locale} copy={form} />
        </div>
      </section>
    </>
  );
}
