import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CalendarDays, MapPin } from "lucide-react";
import { LinkButton } from "@/components/ui/LinkButton";
import { Placeholder } from "@/components/ui/Placeholder";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { inaugurationDate } from "@/data/projects";
import { htmlLang, routing } from "@/i18n/routing";
import { d } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string }>;

// TODO(client): dates of both events; the roundtable has no landing of its own yet, so it opens the project page.
const events = [
  { key: "inauguration", href: "/events/inauguration", date: inaugurationDate },
  { key: "roundtable", href: "/projects/business/international-roundtable", date: null as string | null },
];

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("eventsPage.meta");
  return { title: t("title"), description: t("description"), alternates: alternates(locale, "/events") };
}

// TZ 5.8: events calendar with event pages; the inauguration has its own landing.
export default async function EventsPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("eventsPage.index");
  const tt = loose(t);
  const fmt = new Intl.DateTimeFormat(htmlLang[locale], { day: "numeric", month: "long", year: "numeric" });

  return (
    <>
      <section aria-labelledby="events-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 56 }}>
        <div className="shell">
          <p className="eyebrow rise" style={d(40)}>
            {t("eyebrow")}
          </p>
          <h1 id="events-title" className="h1 mt-4 rise-lift" style={d(100)}>
            {t("title")}
          </h1>
          <p className="lead mt-5 max-w-2xl rise-lift" style={d(160)}>
            {t("lead")}
          </p>
        </div>
      </section>

      <section aria-labelledby="upcoming-title" className="section-y">
        <div className="shell">
          <h2 id="upcoming-title" className="h2">
            {t("upcoming")}
          </h2>
          <ul className="mt-8 grid list-none gap-5 p-0 md:grid-cols-2">
            {events.map((e) => (
              <li key={e.key} id={e.key} className="card flex scroll-mt-28 flex-col gap-4 p-6 md:p-8">
                <p className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                  <span className="inline-flex items-center gap-2 font-semibold">
                    <CalendarDays aria-hidden size={18} />
                    {e.date ? fmt.format(new Date(e.date)) : t("dateTbd")}
                    {e.date ? null : <Placeholder what={t("dateTodo")} />}
                  </span>
                  <span className="inline-flex items-center gap-2 text-muted">
                    <MapPin aria-hidden size={18} /> {tt(`items.${e.key}.place`)}
                  </span>
                </p>
                <h3 className="h3">{tt(`items.${e.key}.name`)}</h3>
                <p className="text-base text-muted">{tt(`items.${e.key}.text`)}</p>
                <div className="mt-auto pt-2">
                  <LinkButton href={e.href} variant="primary" arrow>
                    {t("open")}
                  </LinkButton>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="calendar" aria-labelledby="calendar-title" className="band-tint section-y scroll-mt-24">
        <div className="shell max-w-3xl">
          <h2 id="calendar-title" className="h2">
            {t("calendarTitle")}
          </h2>
          <p className="mt-4 text-base text-muted">{t("calendarText")}</p>
          <StatusDisclaimer variant="block" className="mt-10" />
        </div>
      </section>
    </>
  );
}
