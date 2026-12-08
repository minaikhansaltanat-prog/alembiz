import { getLocale, getTranslations } from "next-intl/server";
import { LinkButton } from "@/components/ui/LinkButton";
import { Counter } from "@/components/ui/Counter";
import { homeStats } from "@/data/stats";
import { d } from "@/lib/css";
import { Globe } from "./Globe";

const counters = ["participants", "countries", "projects", "events"] as const;

export async function Hero() {
  const t = await getTranslations("home.hero");
  const locale = await getLocale();
  return (
    <section className="hero band-navy on-dark grain" aria-labelledby="hero-title">
      <div className="shell hero__grid">
        <div>
          <p className="eyebrow rise inline-flex items-center gap-3" style={d(40)}>
            <span aria-hidden className="relative inline-flex size-2.5">
              <span className="absolute inset-0 rounded-full bg-gold-500" style={{ animation: "pulse-ring 2.6s ease-out infinite" }} />
              <span className="relative size-2.5 rounded-full bg-gold-500" />
            </span>
            {t("eyebrow")}
          </p>
          <h1 id="hero-title" className="hero-title mt-6 rise-lift" style={d(120)}>
            {t("title")}
          </h1>
          <p className="lead mt-7 max-w-xl rise-lift" style={d(220)}>
            {t("subtitle")}
          </p>
          <div className="mt-10 flex flex-wrap gap-3 rise" style={d(320)}>
            <LinkButton href="/membership/apply" variant="gold" arrow>
              {t("primary")}
            </LinkButton>
            <LinkButton href="/brics" variant="outline">
              {t("secondary")}
            </LinkButton>
          </div>
        </div>
        <div className="globe-frame rise" style={d(200)}>
          <Globe label={t("globeLabel")} />
        </div>
      </div>

      <div className="shell mt-12 lg:mt-6">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-6 md:grid-cols-4" aria-label={t("countersLabel")}>
          {counters.map((k, i) => (
            <div key={k} className="stat-slot rise" style={d(420 + i * 70)}>
              <dt className="text-sm text-muted">{t(`counters.${k}`)}</dt>
              <dd className="mt-2 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <span className="stat-num font-heading">
                  <Counter value={homeStats[k]} lang={locale} />
                </span>
                <span className="stat-temp">{t("temp")}</span>
              </dd>
            </div>
          ))}
        </dl>
        <p className="mt-4 text-xs text-muted">{t("countersNote")}</p>
      </div>
    </section>
  );
}
