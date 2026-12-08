import { FileText, Landmark } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { ArrowLink } from "@/components/ui/LinkButton";
import { Placeholder } from "@/components/ui/Placeholder";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";

const items = [
  { key: "maksm", Icon: Landmark },
  { key: "hyperion", Icon: FileText },
] as const;

// Only partners with signed documents (content plan). Scans are published after the client provides them.
export async function Partners() {
  const t = await getTranslations("home.partners");
  return (
    <section id="partners" aria-labelledby="partners-title" className="band-tint section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="partners-title" />
        <ul className="mt-12 grid list-none gap-5 p-0 md:grid-cols-2">
          {items.map(({ key, Icon }, i) => (
            <li key={key} className="card flex gap-5 p-7" data-reveal style={rd(i * 90)}>
              <span aria-hidden className="inline-flex size-14 shrink-0 items-center justify-center rounded-2xl bg-alem-50 text-alem-500 dark:bg-white/5 dark:text-alem-300">
                <Icon size={26} strokeWidth={1.7} />
              </span>
              <div>
                <h3 className="h4">{t(`items.${key}.name`)}</h3>
                <p className="mt-2 text-base text-muted">{t(`items.${key}.text`)}</p>
              </div>
            </li>
          ))}
        </ul>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" data-reveal>
          <p className="flex flex-wrap items-center gap-3 text-sm text-muted">
            {t("note")} <Placeholder />
          </p>
          <ArrowLink href="/about/docs">{t("cta")}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
