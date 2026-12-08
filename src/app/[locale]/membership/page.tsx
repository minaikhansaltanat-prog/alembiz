import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { hasLocale } from "next-intl";
import { getTranslations } from "next-intl/server";
import { ChevronDown } from "lucide-react";
import { Why } from "@/components/home/Why";
import { LinkButton } from "@/components/ui/LinkButton";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { membershipTiers } from "@/data/geo";
import { htmlLang, routing } from "@/i18n/routing";
import { d, rd } from "@/lib/css";
import { alternates } from "@/lib/seo";
import { siteUrl } from "@/lib/site";
import { loose } from "@/lib/t";

type Params = Promise<{ locale: string }>;

const anchors = ["why", "levels", "how", "faq"] as const;
const howSteps = ["apply", "call", "decision", "onboarding"] as const;
const faq = ["status", "price", "who", "documents", "catalog", "guarantees"] as const;
// TZ 7.5: catalog badges — gold for strategic partners, blue for corporate members.
const tierTone: Record<string, string> = { strategic: "gold", corporate: "blue" };

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations("membershipPage.meta");
  return {
    title: t("title"),
    description: t("description"),
    alternates: alternates(locale, "/membership"),
    openGraph: { title: t("title"), description: t("description"), url: `/${locale}/membership` },
  };
}

export default async function MembershipPage({ params }: { params: Params }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  const t = await getTranslations("membershipPage");
  const tt = loose(t);
  const tiers = loose(await getTranslations("geo.tiers"));
  const common = await getTranslations("common");

  const faqLd = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    inLanguage: htmlLang[locale],
    url: `${siteUrl}/${locale}/membership`,
    mainEntity: faq.map((k) => ({
      "@type": "Question",
      name: tt(`faq.items.${k}.q`),
      acceptedAnswer: { "@type": "Answer", text: tt(`faq.items.${k}.a`) },
    })),
  };

  return (
    <>
      <section aria-labelledby="membership-title" className="band-navy on-dark grain" style={{ paddingTop: "calc(var(--header-h) + 72px)", paddingBottom: 72 }}>
        <div className="shell">
          <div className="max-w-3xl">
            <p className="eyebrow rise" style={d(40)}>
              {t("hero.eyebrow")}
            </p>
            <h1 id="membership-title" className="h1 mt-5 rise-lift" style={d(120)}>
              {t("hero.title")}
            </h1>
            <p className="lead mt-6 max-w-2xl rise-lift" style={d(200)}>
              {t("hero.lead")}
            </p>
            <div className="mt-9 flex flex-wrap gap-3 rise" style={d(260)}>
              <LinkButton href="/membership/apply" variant="gold" arrow>
                {t("hero.primary")}
              </LinkButton>
            </div>
          </div>
          <nav aria-label={t("anchors.label")} className="mt-10 rise" style={d(320)}>
            <ul className="flex list-none flex-wrap gap-2.5 p-0">
              {anchors.map((id) => (
                <li key={id}>
                  <a href={`#${id}`} className="chip">
                    {tt(`anchors.${id}`)}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      </section>

      <Why />

      <section id="levels" aria-labelledby="levels-title" className="band-tint section-y scroll-mt-24">
        <div className="shell">
          <SectionHead eyebrow={t("levels.eyebrow")} title={t("levels.title")} id="levels-title" lead={t("levels.lead")} />
          <ul className="mt-10 grid list-none gap-4 p-0 md:grid-cols-2 lg:grid-cols-5">
            {membershipTiers.map((k, i) => (
              <li key={k} className="card tier flex flex-col gap-3 p-6" data-tone={tierTone[k]} data-reveal style={rd(i * 50)}>
                <span className="tier__bar" aria-hidden />
                <h3 className="h4">{tiers(k)}</h3>
                <p className="text-base text-muted">{tt(`levels.items.${k}`)}</p>
                <dl className="mt-auto grid gap-2 border-t border-rule pt-4 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="text-muted">{t("levels.price")}</dt>
                    <dd>
                      <Placeholder what={t("levels.priceTodo")} />
                    </dd>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <dt className="text-muted">{t("levels.terms")}</dt>
                    <dd>
                      <Placeholder what={t("levels.priceTodo")} />
                    </dd>
                  </div>
                </dl>
              </li>
            ))}
          </ul>
          <p className="mt-6 max-w-3xl text-sm text-muted" data-reveal>
            {t("levels.note")}
          </p>
        </div>
      </section>

      <section id="how" aria-labelledby="how-title" className="section-y scroll-mt-24">
        <div className="shell">
          <SectionHead eyebrow={t("how.eyebrow")} title={t("how.title")} id="how-title" lead={t("how.lead")} />
          <ol className="steps mt-12 lg:!grid-cols-4">
            {howSteps.map((k, i) => (
              <li key={k} className="card step" data-reveal style={rd(i * 70)}>
                <span className="step__n">{i + 1}</span>
                <h3 className="h4 mt-5">{tt(`how.steps.${k}.title`)}</h3>
                <p className="mt-2 text-base text-muted">{tt(`how.steps.${k}.text`)}</p>
              </li>
            ))}
          </ol>
          <div className="mt-10" data-reveal>
            <LinkButton href="/membership/apply" variant="primary" arrow>
              {t("hero.primary")}
            </LinkButton>
          </div>
        </div>
      </section>

      <section id="faq" aria-labelledby="faq-title" className="band-tint section-y scroll-mt-24">
        <div className="shell grid gap-10 lg:grid-cols-[minmax(0,4fr)_minmax(0,8fr)] lg:gap-16">
          <SectionHead eyebrow={t("faq.eyebrow")} title={t("faq.title")} id="faq-title" />
          <div className="grid gap-3" data-reveal>
            {faq.map((k) => (
              <details key={k} className="faq card">
                <summary>
                  <span>{tt(`faq.items.${k}.q`)}</span>
                  <ChevronDown aria-hidden size={20} className="faq__icon shrink-0" />
                </summary>
                <p className="px-6 pb-6 text-base text-muted">
                  {tt(`faq.items.${k}.a`)}
                  {k === "price" ? (
                    <>
                      {" "}
                      <Placeholder what={t("levels.priceTodo")} />
                    </>
                  ) : null}
                </p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="membership-cta-title" className="band-navy on-dark grain section-y">
        <div className="shell">
          <div className="max-w-3xl" data-reveal>
            <h2 id="membership-cta-title" className="h2">
              {t("cta.title")}
            </h2>
            <p className="lead mt-5">{t("cta.lead")}</p>
            <div className="mt-9 flex flex-wrap gap-3">
              <LinkButton href="/membership/apply" variant="gold" arrow>
                {common("join")}
              </LinkButton>
            </div>
          </div>
          <StatusDisclaimer variant="block" className="mt-12 max-w-3xl" />
        </div>
      </section>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqLd).replace(/</g, "\\u003c") }} />
    </>
  );
}
