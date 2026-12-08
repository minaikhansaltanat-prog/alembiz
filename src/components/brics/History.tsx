import { getTranslations } from "next-intl/server";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { loose } from "@/lib/t";

// Stages from the club's document "BRICS и ALEMBIZ", part I. The client confirms the years, hence the TODO marker.
const years = [2001, 2006, 2009, 2011, 2014, 2023, 2024, 2025, 2026] as const;

export async function History() {
  const t = await getTranslations("bricsPage.history");
  const tt = loose(t);
  const common = await getTranslations("common");
  return (
    <section id="history" aria-labelledby="history-title" className="section-y">
      <div className="shell grid items-start gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="lg:sticky lg:top-[calc(var(--header-h)+32px)]">
          <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="history-title" lead={t("lead")} mark={<Placeholder what={common("todoConfirm")} />} />
        </div>
        <ol className="timeline">
          {years.map((y, i) => (
            <li key={y} data-reveal style={rd(i * 40)}>
              <p className="font-heading text-2xl font-extrabold leading-none text-gold-ink">{y}</p>
              <h3 className="h4 mt-2">{tt(`items.y${y}.title`)}</h3>
              <p className="mt-1.5 text-base text-muted">{tt(`items.y${y}.text`)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
