export type ProjectStatus = "concept" | "preparation" | "pilot" | "active";

export const projectGroups = ["business", "cities", "education", "culture", "health", "agro", "international"] as const;
export type ProjectGroup = (typeof projectGroups)[number];

// Flagship projects shown on the home page. Texts live in messages `home.ecosystem.flagships.*`.
// TODO(client): confirm each status. Until then every project is a concept, as in the source documents.
export const flagships = [
  { key: "office", slug: "office-alembiz-brics", status: "concept", accent: "var(--cluster-1)" },
  { key: "university", slug: "world-university", status: "concept", accent: "var(--cluster-4)" },
  { key: "jana", slug: "jana-alem", status: "concept", accent: "var(--cluster-2)" },
  { key: "cities", slug: "city-cooperation-network", status: "concept", accent: "var(--cluster-3)" },
  { key: "parasatty", slug: "parasatty-aru-academy", status: "concept", accent: "var(--cluster-5)" },
  { key: "media", slug: "global-south-media-alliance", status: "concept", accent: "var(--cluster-1)" },
] as const satisfies readonly { key: string; slug: string; status: ProjectStatus; accent: string }[];

export type Project = {
  key: string;
  slug: string;
  group: ProjectGroup;
  /** Numbers of the club's source documents (content plan 6.2). */
  docs: string;
  status: ProjectStatus;
  cluster: 1 | 2 | 3 | 4 | 5;
  flagship?: boolean;
};

// Content plan 6.2: every club project by group. Names, summaries and CTAs live in messages `projects.items.<key>`.
// Left out on purpose: the political party (content plan 6.2 Ж — separate site, not on the club portal)
// and the private wedding scenario "Свет с двух сторон" (content plan: confirm with the client before publishing).
// Project 50 is the "Центр финансовой устойчивости ALEMBIZ" (content plan 13), never a bank.
export const projects: Project[] = [
  { key: "office", slug: "office-alembiz-brics", group: "business", docs: "001, 15", status: "concept", cluster: 2, flagship: true },
  { key: "inauguration", slug: "inauguration", group: "business", docs: "000000, 12", status: "concept", cluster: 2 },
  { key: "roundtable", slug: "international-roundtable", group: "business", docs: "13", status: "concept", cluster: 2 },
  { key: "millionaires", slug: "world-millionaires-network", group: "business", docs: "14", status: "concept", cluster: 3 },
  { key: "charter", slug: "charter-supporters-club", group: "business", docs: "18", status: "concept", cluster: 5 },
  { key: "qorjyn", slug: "qorjyn-x", group: "business", docs: "49", status: "concept", cluster: 3 },
  { key: "stability", slug: "financial-stability-centre", group: "business", docs: "50", status: "concept", cluster: 3 },
  { key: "arrs", slug: "arrs", group: "business", docs: "23", status: "concept", cluster: 2 },
  { key: "toptom", slug: "toptom", group: "business", docs: "24", status: "concept", cluster: 2 },

  { key: "jana", slug: "jana-alem", group: "cities", docs: "20", status: "concept", cluster: 4, flagship: true },
  { key: "cities", slug: "city-cooperation-network", group: "cities", docs: "21", status: "concept", cluster: 1, flagship: true },
  { key: "akeler", slug: "akeler-armany", group: "cities", docs: "19", status: "concept", cluster: 1 },
  { key: "expoCity", slug: "international-expo-city", group: "cities", docs: "002", status: "concept", cluster: 1 },
  { key: "diplomacy", slug: "global-symbol-of-diplomacy", group: "cities", docs: "36", status: "concept", cluster: 5 },
  { key: "horses", slug: "horse-breeding-industry", group: "cities", docs: "37", status: "concept", cluster: 1 },

  { key: "university", slug: "world-university", group: "education", docs: "0001, 26", status: "concept", cluster: 5, flagship: true },
  { key: "parasatty", slug: "parasatty-aru-academy", group: "education", docs: "30", status: "concept", cluster: 5, flagship: true },
  { key: "aiCourses", slug: "ai-courses", group: "education", docs: "27", status: "concept", cluster: 4 },
  { key: "aru", slug: "aru-academy", group: "education", docs: "31, 31а", status: "concept", cluster: 5 },
  { key: "livingHuman", slug: "living-human-academy", group: "education", docs: "32", status: "concept", cluster: 5 },

  { key: "media", slug: "global-south-media-alliance", group: "culture", docs: "16", status: "concept", cluster: 4, flagship: true },
  { key: "alemKvanta", slug: "alem-kvanta", group: "culture", docs: "17", status: "concept", cluster: 5 },
  { key: "cinema", slug: "cinema", group: "culture", docs: "35, 38", status: "concept", cluster: 5 },
  { key: "culturalCapital", slug: "cultural-capital", group: "culture", docs: "44", status: "concept", cluster: 5 },
  { key: "heritage", slug: "indigenous-heritage", group: "culture", docs: "45", status: "concept", cluster: 5 },
  { key: "livingHistory", slug: "living-history-of-kazakhstan", group: "culture", docs: "46", status: "concept", cluster: 5 },
  { key: "shai", slug: "qazaqstan-shai-dasturi", group: "culture", docs: "43", status: "concept", cluster: 2 },
  { key: "ladies", slug: "for-lovely-ladies", group: "culture", docs: "29", status: "concept", cluster: 5 },

  { key: "longevity", slug: "alem-shagyn", group: "health", docs: "41", status: "concept", cluster: 5 },
  { key: "reproductive", slug: "reproductive-health", group: "health", docs: "42", status: "concept", cluster: 5 },
  { key: "recovery", slug: "recovery-medicine", group: "health", docs: "48", status: "concept", cluster: 5 },
  { key: "helpMom", slug: "help-mom", group: "health", docs: "47", status: "concept", cluster: 5 },
  { key: "erkinEl", slug: "erkin-el-foundation", group: "health", docs: "25", status: "concept", cluster: 5 },

  { key: "amaranth", slug: "amaranth", group: "agro", docs: "39, 40", status: "concept", cluster: 1 },

  { key: "oop", slug: "organization-of-united-chambers", group: "international", docs: "003, 51, 51а", status: "concept", cluster: 2 },
  { key: "tradeChamber", slug: "world-trade-chamber", group: "international", docs: "33", status: "concept", cluster: 2 },
  { key: "ars", slug: "ars-world-chamber", group: "international", docs: "34", status: "concept", cluster: 3 },
  { key: "silkRoad", slug: "great-silk-road", group: "international", docs: "22", status: "concept", cluster: 2 },
];

// Directions (1..38) each flagship involves, chosen from its source document. TODO(client): confirm.
export const projectDirections: Record<string, number[]> = {
  office: [9, 10, 21, 22, 24, 25, 38],
  university: [22, 24, 25, 31, 32, 33, 38],
  jana: [9, 16, 21, 22, 24, 25, 29, 31],
  cities: [7, 9, 12, 16, 21, 24, 38],
  parasatty: [15, 25, 32, 37, 38],
  media: [9, 10, 22, 24, 25, 32, 37, 38],
};

export const projectBySlug = (slug: string) => projects.find((p) => p.slug === slug);

// Date of the inauguration. TODO(client): the source documents give no date; keep null until it is announced (ISO 8601).
export const inaugurationDate: string | null = null;

export const isProjectGroup = (g: string): g is ProjectGroup => (projectGroups as readonly string[]).includes(g);
export const projectsOf = (g: ProjectGroup) => projects.filter((p) => p.group === g).sort((a, b) => Number(!!b.flagship) - Number(!!a.flagship));
/** Canonical project URL: /projects/<group>/<slug>. The old /projects/<slug> redirects here (next.config.ts). */
export const projectHref = (p: Pick<Project, "group" | "slug">) => `/projects/${p.group}/${p.slug}`;
export const projectHrefBySlug = (slug: string) => {
  const p = projectBySlug(slug);
  return p ? projectHref(p) : "/projects";
};
