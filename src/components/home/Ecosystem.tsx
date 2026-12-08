import { Building, GraduationCap, Network, Radio, Rocket, Sprout } from "lucide-react";
import { getTranslations } from "next-intl/server";
import { flagships, projectGroups } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { ArrowLink } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { StatusBadge } from "@/components/ui/StatusBadge";
import { rd } from "@/lib/css";

const icons = { office: Building, university: GraduationCap, jana: Rocket, cities: Network, parasatty: Sprout, media: Radio } as const;

export async function Ecosystem() {
  const t = await getTranslations("home.ecosystem");
  return (
    <section id="projects" aria-labelledby="eco-title" className="section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="eco-title" lead={t("lead")} />

        <ul className="mt-10 flex list-none flex-wrap gap-2.5 p-0" aria-label={t("groupsLabel")} data-reveal>
          {projectGroups.map((g) => (
            <li key={g}>
              <Link href={`/projects/${g}`} className="chip">
                {t(`groups.${g}`)}
              </Link>
            </li>
          ))}
        </ul>

        <h3 className="eyebrow mt-14" data-reveal>
          {t("flagshipLabel")}
        </h3>
        <ul className="mt-5 grid list-none gap-5 p-0 md:grid-cols-2 lg:grid-cols-3">
          {flagships.map((f, i) => {
            const Icon = icons[f.key];
            return (
              <li key={f.key} data-reveal style={rd((i % 3) * 80)}>
                <Link href={`/projects/${f.slug}`} className="card card-link flex h-full flex-col overflow-hidden">
                  <span className="card-glow" aria-hidden />
                  <span
                    aria-hidden
                    className="relative block h-36 overflow-hidden"
                    style={{ background: `linear-gradient(135deg, color-mix(in srgb, ${f.accent} 78%, #0f1e45) 0%, #0f1e45 100%)` }}
                  >
                    <span className="absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(rgb(255 255 255 / 0.55) 1px, transparent 1.4px)", backgroundSize: "14px 14px" }} />
                    <Icon className="absolute -bottom-5 end-3 text-white/25" size={116} strokeWidth={1.2} />
                  </span>
                  <span className="absolute start-4 top-4">
                    <StatusBadge status={f.status} />
                  </span>
                  <span className="flex flex-1 flex-col gap-3 p-6">
                    <span className="h4">{t(`flagships.${f.key}.name`)}</span>
                    <span className="text-base text-muted">{t(`flagships.${f.key}.text`)}</span>
                    <span className="mt-auto pt-3 font-heading text-sm font-semibold text-link">{t("open")} →</span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-10" data-reveal>
          <ArrowLink href="/projects">{t("all")}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
