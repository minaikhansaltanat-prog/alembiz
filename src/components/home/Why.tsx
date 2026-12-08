import { getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { AudienceTabs, type Audience } from "./AudienceTabs";

// href = where each audience's call to action leads.
const audiences = [
  { key: "entrepreneur", href: "/membership/apply" },
  { key: "company", href: "/membership/levels" },
  { key: "investor", href: "/investors" },
  { key: "culture", href: "/membership/apply" },
  { key: "expert", href: "/membership/apply" },
  { key: "family", href: "/projects/education" },
  { key: "city", href: "/projects/cities" },
] as const;

export async function Why() {
  const t = await getTranslations("home.why");
  const raw = t.raw as (key: string) => unknown;

  const items: Audience[] = audiences.map(({ key, href }) => ({
    key,
    href,
    tab: t(`audiences.${key}.tab`),
    promise: t(`audiences.${key}.promise`),
    cta: t(`audiences.${key}.cta`),
    points: raw(`audiences.${key}.points`) as string[],
  }));

  return (
    <section id="why" aria-labelledby="why-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="why-title" lead={t("lead")} />
        <div className="mt-12" data-reveal>
          <AudienceTabs items={items} label={t("tabsLabel")} />
        </div>

        <div className="mt-8 rounded-2xl border border-dashed border-rule-strong p-6 md:p-8" data-reveal>
          <h3 className="h4">{t("reviewsTitle")}</h3>
          <p className="mt-2 text-base text-muted">{t("reviewsEmpty")}</p>
        </div>

        <div className="mt-10" data-reveal>
          <LinkButton href="/membership/levels" variant="primary" arrow>
            {t("cta")}
          </LinkButton>
        </div>
      </div>
    </section>
  );
}
