import { Calendar, Compass, Handshake } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { bricsInvited, bricsMembers, bricsPartners, KAZAKHSTAN } from "@/data/brics";
import { LinkButton } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusDisclaimer } from "@/components/ui/StatusDisclaimer";
import { loose } from "@/lib/t";
import { rd } from "@/lib/css";
import { BricsMap } from "./BricsMap";

const facts = [
  { key: "one", Icon: Compass },
  { key: "two", Icon: Calendar },
  { key: "three", Icon: Handshake },
] as const;

const legend = [
  { k: "member", label: "legend.member" },
  { k: "invited", label: "legend.invited" },
  { k: "partner", label: "legend.partner" },
  { k: "kz", label: "legend.kazakhstan" },
] as const;

export async function BricsSection() {
  const t = await getTranslations("home.brics");
  const tt = loose(t);
  const ids = [...bricsMembers, ...bricsInvited, ...bricsPartners];
  const names = Object.fromEntries(ids.map((id) => [id, tt(`countries.${id}`)]));

  const lists = [
    { key: "listMembers", ids: bricsMembers },
    { key: "listInvited", ids: bricsInvited },
    { key: "listPartners", ids: bricsPartners },
  ] as const;

  return (
    <section id="brics" aria-labelledby="brics-title" className="band-navy on-dark grain section-y">
      <div className="shell grid items-start gap-14 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <div>
          <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="brics-title" lead={t("lead")} />
          <ul className="mt-10 grid list-none gap-6 p-0">
            {facts.map(({ key, Icon }, i) => (
              <li key={key} className="flex gap-4" data-reveal style={rd(i * 80)}>
                <span aria-hidden className="mt-1 inline-flex size-11 shrink-0 items-center justify-center rounded-xl border border-rule-strong text-gold-300">
                  <Icon size={21} strokeWidth={1.8} />
                </span>
                <div>
                  <h3 className="h4">{t(`facts.${key}.title`)}</h3>
                  <p className="mt-1.5 text-base text-muted">{t(`facts.${key}.text`)}</p>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-10" data-reveal>
            <LinkButton href="/brics#business" variant="gold" arrow>
              {t("cta")}
            </LinkButton>
          </div>
        </div>

        <div data-reveal style={rd(100)}>
          <div className="card map-card">
            <BricsMap label={t("mapLabel")} names={names} />
          </div>
          <ul className="mt-5 flex list-none flex-wrap gap-x-6 gap-y-3 p-0 text-sm text-muted">
            {legend.map(({ k, label }) => (
              <li key={k} className="flex items-center gap-2.5">
                <span className="swatch" data-k={k} aria-hidden />
                {tt(label)}
              </li>
            ))}
          </ul>

          <div className="mt-9 grid gap-x-6 gap-y-8 border-t border-rule pt-8 sm:grid-cols-3">
            {lists.map((g) => (
              <div key={g.key}>
                <h3 className="eyebrow">{tt(g.key)}</h3>
                <ul className="mt-3 grid list-none gap-1 p-0 text-[0.9375rem] leading-snug">
                  {g.ids.map((id) => (
                    <li key={id} className={id === KAZAKHSTAN ? "font-semibold text-gold-300" : "text-fg"}>
                      {names[id]}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="shell mt-12">
        <p className="max-w-3xl text-sm text-muted">{t("footnote")}</p>
        <p className="mt-2 max-w-3xl text-sm text-muted">{t("source")}</p>
        <StatusDisclaimer variant="block" className="mt-8" />
      </div>
    </section>
  );
}
