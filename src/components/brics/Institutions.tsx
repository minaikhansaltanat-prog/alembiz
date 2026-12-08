import { Briefcase, Coins, Landmark } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { loose } from "@/lib/t";

const cards = [
  { key: "ndb", Icon: Landmark },
  { key: "cra", Icon: Coins },
  { key: "council", Icon: Briefcase },
] as const;

// Institutions of the union of states. ALEMBIZ is not one of them and is not a bank (content rule 4).
export async function Institutions() {
  const t = await getTranslations("bricsPage.bank");
  const tt = loose(t);
  return (
    <section id="bank" aria-labelledby="bank-title" className="band-tint section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="bank-title" lead={t("lead")} />
        <ul className="mt-12 grid list-none gap-5 p-0 md:grid-cols-3">
          {cards.map(({ key, Icon }, i) => (
            <li key={key} className="card flex flex-col p-7" data-reveal style={rd(i * 70)}>
              <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-2 text-gold-ink">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <h3 className="h4 mt-5">{tt(`${key}.title`)}</h3>
              <p className="mt-2 text-base text-muted">{tt(`${key}.text`)}</p>
              {key === "ndb" ? (
                <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 border-t border-rule pt-4 text-sm text-muted">
                  {t("ndb.check")} <Placeholder what="ndb.int" />
                </p>
              ) : null}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
