export type ProjectStatus = "concept" | "preparation" | "pilot" | "active";

export const projectGroups = ["business", "cities", "education", "culture", "health", "agro", "international"] as const;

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

// Date of the inauguration. TODO(client): the source documents give no date; keep null until it is announced (ISO 8601).
export const inaugurationDate: string | null = null;
