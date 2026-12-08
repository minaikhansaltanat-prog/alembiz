import { ExternalLink, Play } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";
import { loose } from "@/lib/t";

// Official sites of the 2026 chairmanship and of the New Development Bank (checked 07.12.2026; re-verify before launch).
const sources = [
  { key: "india", host: "brics2026.gov.in", href: "https://brics2026.gov.in" },
  { key: "ndb", host: "ndb.int", href: "https://www.ndb.int" },
] as const;

// Content rule 6: BRICS video is only embedded from official channels (youtube-nocookie), never re-uploaded.
// No official video ids are confirmed yet, so the slot shows an empty state instead of a made-up embed.
export async function Sources() {
  const t = await getTranslations("bricsPage.sources");
  const tt = loose(t);
  const common = await getTranslations("common");
  return (
    <section id="video" aria-labelledby="video-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="video-title" lead={t("lead")} />
        <div className="mt-12 grid items-start gap-5 lg:grid-cols-2">
          <div className="rounded-2xl border border-dashed border-rule-strong p-7 md:p-8" data-reveal>
            <span aria-hidden className="inline-flex size-11 items-center justify-center rounded-xl bg-surface-2 text-gold-ink">
              <Play size={21} strokeWidth={1.8} />
            </span>
            <h3 className="h4 mt-5">{t("videoTitle")}</h3>
            <p className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-muted">
              {t("videoEmpty")} <Placeholder what={common("todoConfirm")} />
            </p>
          </div>

          <div data-reveal style={rd(70)}>
            <h3 className="h4">{t("listTitle")}</h3>
            <ul className="mt-5 grid list-none gap-3 p-0">
              {sources.map(({ key, host, href }) => (
                <li key={key} className="card p-5">
                  <p className="font-heading font-semibold">{tt(`items.${key}.title`)}</p>
                  <p className="mt-1 text-sm text-muted">{tt(`items.${key}.text`)}</p>
                  <a href={href} target="_blank" rel="noopener noreferrer" className="arrow-link mt-3 inline-flex items-center gap-2 text-base">
                    {host}
                    <ExternalLink aria-hidden size={16} strokeWidth={2.2} />
                    <span className="sr-only">({t("external")})</span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-muted">
              {t("more")} <Placeholder what={common("todoConfirm")} />
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
