import { getTranslations } from "next-intl/server";
import { flagships, projectGroups, projectHrefBySlug } from "@/data/projects";
import { Link } from "@/i18n/navigation";
import { flagshipIcons as icons, ProjectCard } from "@/components/projects/ProjectCard";
import { ArrowLink } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { rd } from "@/lib/css";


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
          {flagships.map((f, i) => (
              <li key={f.key} data-reveal style={rd((i % 3) * 80)}>
                <ProjectCard
                  href={projectHrefBySlug(f.slug)}
                  name={t(`flagships.${f.key}.name`)}
                  text={t(`flagships.${f.key}.text`)}
                  status={f.status}
                  accent={f.accent}
                  Icon={icons[f.key]}
                  open={t("open")}
                />
              </li>
          ))}
        </ul>

        <div className="mt-10" data-reveal>
          <ArrowLink href="/projects">{t("all")}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
