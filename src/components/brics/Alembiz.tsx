import { Check, X } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { loose } from "@/lib/t";

// Evidence base from the content plan (4.2). Every entry waits for its scan; `open` entries also wait for a fact from the client.
const evidence = [
  { key: "memorandum", open: false },
  { key: "protocol", open: true },
  { key: "forum", open: false },
  { key: "maksm", open: false },
  { key: "hyperion", open: false },
] as const;

// The honest model (content rule 1 and 2): independent business infrastructure, no official BRICS status.
export async function Alembiz() {
  const t = await getTranslations("bricsPage.alembiz");
  const tt = loose(t);
  const common = await getTranslations("common");
  const raw = t.raw as (key: string) => unknown;
  const list = (key: string) => raw(key) as string[];
  return (
    <section id="alembiz" aria-labelledby="alembiz-title" className="band-tint section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="alembiz-title" lead={t("lead")} />

        <blockquote className="mt-12 max-w-4xl border-s-4 border-gold-500 ps-6 md:ps-8" data-reveal>
          <p className="font-heading text-xl font-semibold leading-snug md:text-2xl">«{t("formulation")}»</p>
        </blockquote>

        <div className="mt-12 grid gap-5 lg:grid-cols-2">
          {(
            [
              { key: "is", Icon: Check, accent: "text-gold-ink" },
              { key: "isNot", Icon: X, accent: "text-muted" },
            ] as const
          ).map(({ key, Icon, accent }, i) => (
            <div key={key} className="card p-7 md:p-8" data-reveal style={rd(i * 70)}>
              <h3 className="h4">{tt(`${key}.title`)}</h3>
              <ul className="mt-5 grid list-none gap-3.5 p-0">
                {list(`${key}.items`).map((item) => (
                  <li key={item} className="flex gap-3 text-base">
                    <Icon aria-hidden size={20} strokeWidth={2.2} className={`mt-0.5 shrink-0 ${accent}`} />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-16">
          <h3 className="h3" data-reveal>
            {t("evidence.title")}
          </h3>
          <p className="mt-3 max-w-3xl text-base text-muted" data-reveal>
            {t("evidence.lead")}
          </p>
          <ol className="mt-8 grid list-none gap-4 p-0 md:grid-cols-2">
            {evidence.map(({ key, open }, i) => (
              <li key={key} className="card flex flex-col gap-2 border-s-4 border-s-gold-500 p-6" data-reveal style={rd(i * 50)}>
                <p className="font-heading text-sm font-semibold text-gold-ink">{tt(`evidence.items.${key}.date`)}</p>
                <h4 className="h4">{tt(`evidence.items.${key}.title`)}</h4>
                <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-muted">
                  {tt(`evidence.items.${key}.text`)}
                  {open ? <Placeholder what={common("todoConfirm")} /> : null}
                </p>
                <p className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-1 pt-3 text-sm text-muted">
                  {t("evidence.scan")} <Placeholder what={t("evidence.scan")} />
                </p>
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-16 max-w-4xl" data-reveal>
          <h3 className="h3">{t("wording.title")}</h3>
          <p className="mt-3 text-base text-muted">{t("wording.lead")}</p>
          <ul className="mt-6 grid list-none gap-3 p-0">
            {list("wording.items").map((w) => (
              <li key={w} className="rounded-xl border border-rule-strong bg-surface px-5 py-4 font-heading text-base font-semibold">
                «{w}»
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
