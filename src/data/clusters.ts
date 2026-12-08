// ALEMBIZ's own classification: 5 clusters x 38 directions. Names live in messages `taxonomy.*`.
// Cluster colors are used as fills/markers only (cluster 2 and 5 fail 4.5:1 as text on white).
export type Cluster = { id: 1 | 2 | 3 | 4 | 5; color: string; from: number; to: number };

export const clusters: Cluster[] = [
  { id: 1, color: "var(--cluster-1)", from: 1, to: 8 },
  { id: 2, color: "var(--cluster-2)", from: 9, to: 16 },
  { id: 3, color: "var(--cluster-3)", from: 17, to: 23 },
  { id: 4, color: "var(--cluster-4)", from: 24, to: 31 },
  { id: 5, color: "var(--cluster-5)", from: 32, to: 38 },
];
