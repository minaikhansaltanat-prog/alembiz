import { getTranslations } from "next-intl/server";
import { clusters } from "@/data/clusters";
import { ArrowLink } from "@/components/ui/LinkButton";
import { SectionHead } from "@/components/ui/SectionHead";
import { loose } from "@/lib/t";
import { ClusterExplorer, type ClusterView } from "./ClusterExplorer";

const roman = ["I", "II", "III", "IV", "V"];

export async function Clusters() {
  const t = await getTranslations("home.clusters");
  const tx = loose(await getTranslations("taxonomy"));

  const view: ClusterView[] = clusters.map((c, i) => ({
    id: c.id,
    roman: roman[i],
    name: tx(`clusters.${c.id}`),
    color: c.color,
    directions: Array.from({ length: c.to - c.from + 1 }, (_, k) => ({ n: c.from + k, name: tx(`directions.${c.from + k}`) })),
  }));

  return (
    <section id="clusters" aria-labelledby="clusters-title" className="band-tint section-y">
      <div className="shell">
        <SectionHead eyebrow={t("eyebrow")} title={t("title")} id="clusters-title" lead={t("lead")} />
        <div className="mt-12" data-reveal>
          <ClusterExplorer clusters={view} labels={{ tabs: t("tabsLabel"), directions: t("directionsLabel"), count: t("countLabel") }} />
        </div>
        <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between" data-reveal>
          <p className="text-sm text-muted">{t("note")}</p>
          <ArrowLink href="/members/clusters">{t("cta")}</ArrowLink>
        </div>
      </div>
    </section>
  );
}
