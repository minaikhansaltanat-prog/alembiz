import { clusters } from "@/data/clusters";
import type { Community, KzRegion, MembershipTier } from "@/data/geo";

// DEMO DATA ONLY. Content rule 5: no real people or companies until the club supplies members who agreed to publication.
// Every record is generated, named "Demo member NN" in the page language, and the pages show a demo banner.
// TODO(client): replace with the members collection from the CMS (step 6) — only profiles with catalog consent.
export type DemoMember = {
  slug: string;
  n: number;
  kind: "person" | "company";
  communities: Community[];
  cluster: number;
  directions: number[];
  country: string; // ISO alpha-2
  region?: KzRegion;
  tier: MembershipTier;
  verified: boolean;
  projects: string[];
};

const regions: KzRegion[] = ["almaty", "astana", "shymkent", "karaganda", "eastKz", "aktobe", "atyrau", "turkestan", "pavlodar", "mangystau", "kostanay", "zhambyl", "abai", "baikonur"];
const foreign = ["CN", "IN", "AE", "UZ", "BR", "TR", "MY", "EG"];
const communityCycle: Community[][] = [
  ["business"],
  ["business", "international"],
  ["art"],
  ["science", "experts"],
  ["media"],
  ["business", "women"],
  ["youth", "science"],
  ["medicine"],
  ["experts"],
];
const tiers: MembershipTier[] = ["participant", "resident", "corporate", "resident", "strategic", "participant", "honorary"];
const projectCycle = [["office"], ["university"], [], ["jana", "cities"], ["media"], ["parasatty"], []];

export const demoMembers: DemoMember[] = Array.from({ length: 24 }, (_, i) => {
  const n = i + 1;
  const cluster = clusters[i % clusters.length];
  const span = cluster.to - cluster.from + 1;
  const d1 = cluster.from + ((i * 3) % span);
  const d2 = cluster.from + ((i * 3 + 2) % span);
  const isForeign = i % 3 === 2;
  return {
    slug: `demo-${String(n).padStart(2, "0")}`,
    n,
    kind: i % 2 ? "company" : "person",
    communities: communityCycle[i % communityCycle.length],
    cluster: cluster.id,
    directions: d1 === d2 ? [d1] : [d1, d2],
    country: isForeign ? foreign[i % foreign.length] : "KZ",
    region: isForeign ? undefined : regions[i % regions.length],
    tier: tiers[i % tiers.length],
    verified: i % 4 === 0,
    projects: projectCycle[i % projectCycle.length],
  };
});

export const memberBySlug = (slug: string) => demoMembers.find((m) => m.slug === slug);
