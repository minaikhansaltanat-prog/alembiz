import { Cog, Coins, Route, Store } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { loose } from "@/lib/t";

const cards = [
  { key: "markets", Icon: Store },
  { key: "payments", Icon: Coins },
  { key: "logistics", Icon: Route },
  { key: "tech", Icon: Cog },
] as const;

// The three benchmarks come from the club's document (speech at the 2026 business forum); they are proposals, not obligations.
const benchmarks = [
  { key: "barriers", n: "10" },
  { key: "startups", n: "100" },
  { key: "links", n: "1000" },
] as const;

export async function Business() {
  const t = await getTranslations("bricsPage.business");
  const tt = loose(t);
  const common = await getTranslations("common");
  return (
    <section id="business" aria-labelledby="business-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="business-title" lead={t("lead")} />
        <ul className="mt-12 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4">
          {cards.map(({ key, Icon }, i) => (
            <li key={key} className="card p-7" data-reveal style={rd(i * 70)}>
              <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-2 text-gold-ink">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <h3 className="h4 mt-5">{tt(`cards.${key}.title`)}</h3>
              <p className="mt-2 text-base text-muted">{tt(`cards.${key}.text`)}</p>
            </li>
          ))}
        </ul>

        <div className="band-navy on-dark grain mt-14 overflow-hidden rounded-3xl p-8 md:p-12" data-reveal>
          <h3 className="h3">{t("benchmarks.title")}</h3>
          <p className="mt-4 max-w-3xl text-base text-muted">{t("benchmarks.lead")}</p>
          <ul className="mt-9 grid list-none gap-8 p-0 md:grid-cols-3">
            {benchmarks.map(({ key, n }) => (
              <li key={key} className="border-t border-rule-strong pt-5">
                <p className="font-heading text-6xl font-extrabold leading-none tracking-tight text-gold-300">{n}</p>
                <p className="mt-4 text-base">{tt(`benchmarks.items.${key}`)}</p>
              </li>
            ))}
          </ul>
          <p className="mt-9 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
            {t("benchmarks.source")} <Placeholder what={common("todoConfirm")} />
          </p>
        </div>
      </div>
    </section>
  );
}
