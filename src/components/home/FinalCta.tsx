import { getLocale, getTranslations } from "next-intl/server";
import { SectionHead } from "@/components/ui/SectionHead";
import { loose } from "@/lib/t";
import { LeadForm } from "./LeadForm";

export async function FinalCta() {
  const t = await getTranslations("home.cta");
  const f = await getTranslations("leadForm");
  const tx = loose(await getTranslations("taxonomy"));
  const locale = await getLocale();

  const clusters = [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: tx(`clusters.${n}`) }));
  clusters.push({ value: "unknown", label: f("clusterUnknown") });

  return (
    <section id="join" aria-labelledby="cta-title" className="band-navy on-dark grain section-y">
      <div className="shell grid items-center gap-12 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-20">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="cta-title" lead={t("lead")} />
        <div className="on-light card p-6 md:p-9" data-reveal>
          <h3 className="h4 mb-6">{f("title")}</h3>
          <LeadForm
            locale={locale}
            clusters={clusters}
            labels={{
              name: f("name"),
              namePlaceholder: f("namePlaceholder"),
              phone: f("phone"),
              phonePlaceholder: f("phonePlaceholder"),
              cluster: f("cluster"),
              clusterPlaceholder: f("clusterPlaceholder"),
              consent: f("consent"),
              consentLink: f("consentLink"),
              submit: f("submit"),
              sending: f("sending"),
              success: f("success"),
              errors: {
                name: f("errors.name"),
                phone: f("errors.phone"),
                cluster: f("errors.cluster"),
                consent: f("errors.consent"),
                server: f("errors.server"),
              },
            }}
          />
        </div>
      </div>
    </section>
  );
}
