import { getTranslations } from "next-intl/server";
import type { MemberView } from "@/components/members/Directory";
import { demoMembers, type DemoMember } from "@/data/members";
import type { Locale } from "@/i18n/routing";
import { countryNamer } from "@/lib/options";
import { loose } from "@/lib/t";

/** Localised view of a demo member for cards and the profile page. */
export async function memberViewer(locale: Locale) {
  const t = loose(await getTranslations());
  const country = countryNamer(locale);
  return (m: DemoMember): MemberView => ({
    slug: m.slug,
    name: t("membersPage.demoName", { n: String(m.n).padStart(2, "0") }),
    initials: String(m.n).padStart(2, "0"),
    kind: t(`membersPage.kind.${m.kind}`),
    communities: m.communities,
    communityLabels: m.communities.map((c) => t(`geo.communities.${c}`)),
    cluster: String(m.cluster),
    clusterLabel: t(`taxonomy.clusters.${m.cluster}`),
    directions: m.directions.map(String),
    directionLabels: m.directions.map((n) => t(`taxonomy.directions.${n}`)),
    country: m.country,
    place: m.region ? `${t(`geo.regions.${m.region}`)}, ${country(m.country)}` : country(m.country),
    region: m.region,
    tier: m.tier,
    tierLabel: t(`geo.tiers.${m.tier}`),
    verified: m.verified,
    projects: m.projects,
  });
}

export async function memberViews(locale: Locale) {
  const view = await memberViewer(locale);
  return demoMembers.map(view);
}
