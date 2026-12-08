import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { CalendarDays, MapPin, Mic, Radio, Ticket, Users } from "lucide-react";
import { Countdown } from "@/components/events/Countdown";
import { ProjectForm, type ProjectFormCopy } from "@/components/projects/ProjectForm";
import { LinkButton } from "@/components/ui/LinkButton";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { inaugurationDate } from "@/data/projects";
import { routing } from "@/i18n/routing";
import { d, rd } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string }>;
type Day = { days: string; title: string; text: string };
type Item = { title: string; text: string };

const ticketKeys = ["participant", "exhibitor", "investor", "media"] as const;
// Public map search, no embed: no third-party scripts or cookies on the page.
const mapUrl = "https://www.openstreetmap.org/search?query=%D0%94%D0%B2%D0%BE%D1%80%D0%B5%D1%86%20%D0%A0%D0%B5%D1%81%D0%BF%D1%83%D0%B1%D0%BB%D0%B8%D0%BA%D0%B8%20%D0%90%D0%BB%D0%BC%D0%B0%D1%82%D1%8B";

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("eventsPage.inauguration.meta");
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/events/inauguration"),
    openGraph: { title: t("title"), description: t("description"), url: `/${locale}/events/inauguration` },
  };
}

// TZ 5.8 "Inauguration ALEMBIZ" landing: programme by days, speakers, venue, ticket types, stream, registration.
// Facts come from the club's event card (doc 000000/12); 3,500 participants is a plan, the date is not announced yet.
export default async function InaugurationPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("eventsPage.inauguration");
  const tt = loose(t);
  const raw = t.raw as (key: string) => unknown;
  const base = ((await getTranslations("projects")).raw as (key: string) => unknown)("form") as ProjectFormCopy;
  const form = { ...base, ...(raw("form") as Partial<ProjectFormCopy>) };
  const days = raw("program.days") as Day[];
  const audience = raw("audience.items") as Item[];
  const chain = raw("about.chain") as string[];

  return (
    <>
      <section aria-labelledby="inauguration-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 64 }}>
        <div className="shell grid items-end gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <div>
            <p className="eyebrow rise" style={d(40)}>
              {t("eyebrow")}
            </p>
            <h1 id="inauguration-title" className="h1 mt-4 rise-lift" style={d(100)}>
              {t("title")}
            </h1>
            <p className="lead mt-5 max-w-2xl rise-lift" style={d(160)}>
              {t("lead")}
            </p>
            <ul className="mt-8 flex list-none flex-wrap gap-x-6 gap-y-3 p-0 font-heading text-base font-semibold">
              <li className="inline-flex items-center gap-2">
                <MapPin aria-hidden size={18} /> {t("facts.city")}, {t("facts.venue")}
              </li>
              <li className="inline-flex items-center gap-2">
                <CalendarDays aria-hidden size={18} /> {t("facts.days")}
              </li>
              <li className="inline-flex items-center gap-2">
                <Users aria-hidden size={18} /> {t("facts.people")} <span className="font-normal opacity-80">({t("facts.peopleNote")})</span>
              </li>
            </ul>
            <div className="mt-9 flex flex-wrap gap-3">
              <a href="#register" className="btn btn-gold">
                {t("register")}
              </a>
              <LinkButton href="/media#accreditation" variant="outline">
                {t("accreditation")}
              </LinkButton>
            </div>
          </div>
          <div className="rounded-2xl border border-white/20 p-6">
            {inaugurationDate ? (
              <Countdown date={inaugurationDate} labels={{ label: t("countdown.label"), days: t("countdown.days"), hours: t("countdown.hours"), minutes: t("countdown.minutes") }} />
            ) : (
              <>
                <p className="eyebrow">{t("countdown.label")}</p>
                <p className="mt-2 font-heading text-2xl font-bold">{t("countdown.tbd")}</p>
                <p className="mt-3">
                  <Placeholder what={t("countdown.todo")} />
                </p>
              </>
            )}
          </div>
        </div>
      </section>

      <section aria-labelledby="about-title" className="section-y">
        <div className="shell">
          <SectionHead eyebrow={t("about.eyebrow")} title={t("about.title")} id="about-title" lead={t("about.text")} />
          <ol className="chain mt-10" aria-label={t("about.title")} data-reveal>
            {chain.map((k) => (
              <li key={k}>
                <span>{k}</span>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section id="program" aria-labelledby="program-title" className="band-tint section-y scroll-mt-24">
        <div className="shell">
          <SectionHead eyebrow={t("program.eyebrow")} title={t("program.title")} id="program-title" lead={t("program.lead")} />
          <ol className="mt-10 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-4">
            {days.map((x, i) => (
              <li key={x.days} className="card flex flex-col gap-3 p-6" data-reveal style={rd(i * 60)}>
                <span className="font-heading text-sm font-semibold text-gold-ink">{x.days}</span>
                <h3 className="h4">{x.title}</h3>
                <p className="text-base text-muted">{x.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section aria-labelledby="audience-title" className="section-y">
        <div className="shell">
          <SectionHead eyebrow={t("audience.eyebrow")} title={t("audience.title")} id="audience-title" />
          <ul className="mt-10 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-4">
            {audience.map((x, i) => (
              <li key={x.title} className="card p-6" data-reveal style={rd(i * 50)}>
                <h3 className="h4">{x.title}</h3>
                <p className="mt-2 text-base text-muted">{x.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section aria-label={`${t("speakers.title")}, ${t("venue.title")}, ${t("stream.title")}`} className="band-tint section-y">
        <div className="shell grid gap-5 md:grid-cols-3">
          <div className="card p-6">
            <h2 className="h4 flex items-center gap-2">
              <Mic aria-hidden size={20} /> {t("speakers.title")}
            </h2>
            <p className="mt-3 text-base text-muted">
              {t("speakers.text")} <Placeholder what={t("speakers.todo")} />
            </p>
          </div>
          <div className="card p-6">
            <h2 className="h4 flex items-center gap-2">
              <MapPin aria-hidden size={20} /> {t("venue.title")}
            </h2>
            <p className="mt-3 text-base text-muted">{t("venue.text")}</p>
            <a href={mapUrl} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block font-heading text-sm font-semibold text-link underline underline-offset-4">
              {t("venue.map")} ↗
            </a>
          </div>
          <div className="card p-6">
            <h2 className="h4 flex items-center gap-2">
              <Radio aria-hidden size={20} /> {t("stream.title")}
            </h2>
            <p className="mt-3 text-base text-muted">{t("stream.text")}</p>
          </div>
        </div>
      </section>

      <section id="tickets" aria-labelledby="tickets-title" className="section-y scroll-mt-24">
        <div className="shell">
          <h2 id="tickets-title" className="h2 flex items-center gap-3">
            <Ticket aria-hidden size={28} /> {t("tickets.title")}
          </h2>
          <p className="mt-4 max-w-3xl text-base text-muted">{t("tickets.lead")}</p>
          <ul className="mt-8 grid list-none gap-4 p-0 sm:grid-cols-2 lg:grid-cols-4">
            {ticketKeys.map((k) => (
              <li key={k} className="card flex flex-col gap-3 p-5">
                <h3 className="h4">{tt(`tickets.items.${k}`)}</h3>
                <p className="flex flex-wrap items-center justify-between gap-2 border-t border-rule pt-3 text-sm">
                  <span className="text-muted">{t("tickets.price")}</span>
                  <Placeholder what={t("tickets.todo")} />
                </p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="register" aria-labelledby="register-title" className="band-tint section-y scroll-mt-24">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)]">
          <div>
            <h2 id="register-title" className="h2">
              {form.title}
            </h2>
            <p className="mt-4 text-base text-muted">{form.lead}</p>
            <StatusDisclaimer variant="block" className="mt-8" />
          </div>
          <ProjectForm target="event:inauguration" locale={locale} copy={form} />
        </div>
      </section>
    </>
  );
}
