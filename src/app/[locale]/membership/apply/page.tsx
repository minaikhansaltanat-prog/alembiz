import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { LockKeyhole, PhoneCall, ShieldCheck } from "lucide-react";
import { ApplicationForm, type ApplyCopy } from "@/components/membership/ApplicationForm";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { routing } from "@/i18n/routing";
import { d } from "@/lib/css";
import { formOptions } from "@/lib/options";
import { alternates } from "@/lib/seo";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string }>;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("applyPage.meta");
  return { title: t("title"), description: t("description"), alternates: alternates(locale, "/membership/apply") };
}

// TZ 5.5: step-by-step application with autosave, IIN/BIN check, consents, spam protection; sent to the CRM adapter.
export default async function ApplyPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("applyPage");
  const tt = loose(t);
  const root = await getTranslations();
  const copy = (root.raw as (key: string) => unknown)("applyForm") as ApplyCopy;
  const options = await formOptions(locale);

  return (
    <>
      <section aria-labelledby="apply-title" className="band-navy on-dark" style={{ paddingTop: "calc(var(--header-h) + 64px)", paddingBottom: 56 }}>
        <div className="shell">
          <p className="eyebrow rise" style={d(40)}>
            {t("eyebrow")}
          </p>
          <h1 id="apply-title" className="h1 mt-4 rise-lift" style={d(100)}>
            {t("title")}
          </h1>
          <p className="lead mt-5 max-w-2xl rise-lift" style={d(160)}>
            {t("lead")}
          </p>
        </div>
      </section>
      <section className="section-y !pt-12">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,8fr)_minmax(0,4fr)]">
          <ApplicationForm locale={locale} copy={copy} options={options} />
          <aside className="grid content-start gap-4" aria-label={t("asideLabel")}>
            {(
              [
                { key: "call", Icon: PhoneCall },
                { key: "privacy", Icon: LockKeyhole },
                { key: "verify", Icon: ShieldCheck },
              ] as const
            ).map(({ key, Icon }) => (
              <div key={key} className="card flex gap-4 p-5">
                <Icon aria-hidden size={24} strokeWidth={1.7} className="mt-0.5 shrink-0 text-link" />
                <div>
                  <h2 className="h4">{tt(`aside.${key}.title`)}</h2>
                  <p className="mt-1.5 text-sm text-muted">{tt(`aside.${key}.text`)}</p>
                </div>
              </div>
            ))}
            <StatusDisclaimer variant="block" />
          </aside>
        </div>
      </section>
    </>
  );
}
