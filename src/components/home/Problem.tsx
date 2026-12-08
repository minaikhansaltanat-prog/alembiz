import { Globe, Landmark, Puzzle, Users } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";

const cards = [
  { key: "market", Icon: Globe },
  { key: "investor", Icon: Landmark },
  { key: "team", Icon: Users },
] as const;

export async function Problem() {
  const t = await getTranslations("home.problem");
  return (
    <section aria-labelledby="problem-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="problem-title" />

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {cards.map(({ key, Icon }, i) => (
            <article key={key} className="card gap-card" data-reveal style={rd(i * 90)}>
              <span aria-hidden className="inline-flex size-12 items-center justify-center rounded-2xl bg-alem-50 text-alem-500 dark:bg-white/5 dark:text-alem-300">
                <Icon size={24} strokeWidth={1.8} />
              </span>
              <p className="h3 mt-2">{t(`cards.${key}.lead`)}</p>
              <span className="gap-chip">{t(`cards.${key}.gap`)}</span>
            </article>
          ))}
        </div>

        <div
          className="band-navy on-dark grain mt-5 grid items-center gap-6 overflow-hidden rounded-[28px] border border-rule p-8 md:grid-cols-[auto_1fr] md:gap-10 md:p-12"
          data-reveal
          style={rd(120)}
        >
          <span aria-hidden className="inline-flex size-16 items-center justify-center rounded-2xl bg-gold-500 text-navy md:size-20">
            <Puzzle size={34} strokeWidth={1.8} />
          </span>
          <div>
            <h3 className="h3 max-w-2xl">{t("answerTitle")}</h3>
            <p className="lead mt-4 max-w-3xl">{t("answerText")}</p>
          </div>
        </div>
      </div>
    </section>
  );
}
