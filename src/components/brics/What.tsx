import { Ban, Briefcase, Globe, Handshake, Target } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { loose } from "@/lib/t";

// Five questions from the content plan (4.2). Wide cards on the first row, two wider ones below.
const cards = [
  { key: "who", Icon: Globe, span: "lg:col-span-2" },
  { key: "why", Icon: Target, span: "lg:col-span-2" },
  { key: "how", Icon: Handshake, span: "lg:col-span-2" },
  { key: "not", Icon: Ban, span: "lg:col-span-3" },
  { key: "me", Icon: Briefcase, span: "lg:col-span-3" },
] as const;

export async function What() {
  const t = await getTranslations("bricsPage.what");
  const tt = loose(t);
  const steps = t.raw("chain.steps") as string[];
  return (
    <section id="what" aria-labelledby="what-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="what-title" lead={t("lead")} />
        <ul className="mt-12 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-6">
          {cards.map(({ key, Icon, span }, i) => (
            <li key={key} className={`card p-7 ${span}`} data-reveal style={rd(i * 70)}>
              <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-2 text-gold-ink">
                <Icon size={22} strokeWidth={1.8} />
              </span>
              <h3 className="h4 mt-5">{tt(`cards.${key}.title`)}</h3>
              <p className="mt-2 text-base text-muted">{tt(`cards.${key}.text`)}</p>
            </li>
          ))}
        </ul>

        <div className="mt-14" data-reveal>
          <h3 className="eyebrow">{t("chain.title")}</h3>
          <ol className="chain mt-4">
            {steps.map((s) => (
              <li key={s}>
                <span>{s}</span>
              </li>
            ))}
          </ol>
          <p className="mt-4 max-w-3xl text-sm text-muted">{t("chain.note")}</p>
        </div>
      </div>
    </section>
  );
}
