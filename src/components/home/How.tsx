import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";

const steps = ["idea", "partnership", "solution", "investment", "scale"] as const;

export async function How() {
  const t = await getTranslations("home.how");
  return (
    <section aria-labelledby="how-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="how-title" />
        <ol className="steps mt-14">
          {steps.map((s, i) => (
            <li key={s} className="card step" data-reveal style={rd(i * 80)}>
              <span className="step__n" aria-hidden>
                {i + 1}
              </span>
              <h3 className="h4 mt-5">{t(`steps.${s}.title`)}</h3>
              <p className="mt-2 text-base text-muted">{t(`steps.${s}.text`)}</p>
            </li>
          ))}
        </ol>
        <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" data-reveal>
          <p className="max-w-2xl text-sm text-muted">{t("note")}</p>
          <ArrowLink href="/membership/how">{t("cta")}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
