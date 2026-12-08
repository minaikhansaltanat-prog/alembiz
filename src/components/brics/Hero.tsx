import { getTranslations } from "next-intl/server";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { d } from "@/lib/css";
import { loose } from "@/lib/t";

export const anchorIds = ["what", "countries", "history", "bank", "kazakhstan", "business", "alembiz", "video"] as const;

export async function Hero() {
  const t = await getTranslations("bricsPage");
  const tt = loose(t);
  return (
    <section aria-labelledby="brics-title" className="band-navy on-dark grain" style={{ paddingTop: "calc(var(--header-h) + 72px)", paddingBottom: 72 }}>
      <div className="shell">
        <div className="max-w-3xl">
          <p className="eyebrow rise" style={d(40)}>
            {t("hero.eyebrow")}
          </p>
          <h1 id="brics-title" className="h1 mt-5 rise-lift" style={d(120)}>
            {t("hero.title")}
          </h1>
          <p className="lead mt-6 max-w-2xl rise-lift" style={d(220)}>
            {t("hero.lead")}
          </p>
        </div>
        <nav aria-label={t("anchors.label")} className="mt-10 rise" style={d(320)}>
          <ul className="flex list-none flex-wrap gap-2.5 p-0">
            {anchorIds.map((id) => (
              <li key={id}>
                <a href={`#${id}`} className="chip">
                  {tt(`anchors.${id}`)}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <StatusDisclaimer variant="block" className="mt-10 max-w-3xl rise" />
      </div>
    </section>
  );
}
