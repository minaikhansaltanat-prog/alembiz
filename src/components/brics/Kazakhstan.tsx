import { Cpu, Droplets, Route, TrendingUp, Wheat, Gem } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { loose } from "@/lib/t";

const priorities = [
  { key: "trade", Icon: TrendingUp },
  { key: "logistics", Icon: Route },
  { key: "minerals", Icon: Gem },
  { key: "energy", Icon: Wheat },
  { key: "ai", Icon: Cpu },
  { key: "water", Icon: Droplets },
] as const;

const stats = ["partner", "session"] as const;

export async function Kazakhstan() {
  const t = await getTranslations("bricsPage.kazakhstan");
  const tt = loose(t);
  const common = await getTranslations("common");
  return (
    <section id="kazakhstan" aria-labelledby="kazakhstan-title" className="band-navy on-dark grain section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="kazakhstan-title" lead={t("lead")} />

        <ul className="mt-12 grid list-none gap-5 p-0 md:grid-cols-2">
          {stats.map((k, i) => (
            <li key={k} className="card p-7" data-reveal style={rd(i * 70)}>
              <p className="font-heading text-3xl font-extrabold tracking-tight text-gold-300">{tt(`stats.${k}.value`)}</p>
              <p className="mt-2 text-base text-muted">{tt(`stats.${k}.text`)}</p>
            </li>
          ))}
        </ul>

        <div className="mt-14" data-reveal>
          <h3 className="eyebrow">{t("prioritiesTitle")}</h3>
          <ul className="mt-5 grid list-none gap-3 p-0 sm:grid-cols-2 lg:grid-cols-3">
            {priorities.map(({ key, Icon }) => (
              <li key={key} className="flex items-center gap-3.5 rounded-xl border border-rule px-4 py-3.5">
                <Icon aria-hidden size={21} strokeWidth={1.8} className="shrink-0 text-gold-300" />
                <span className="text-base">{tt(`priorities.${key}`)}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="mt-10 max-w-3xl text-base text-muted" data-reveal>
          {t("outlook")}
        </p>
        <p className="mt-4 flex max-w-3xl flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted" data-reveal>
          {t("source")} <Placeholder what={common("todoConfirm")} />
        </p>
      </div>
    </section>
  );
}
