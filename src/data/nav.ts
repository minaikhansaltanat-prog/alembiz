// Information architecture from the content plan (portal map). Keys match messages `nav.items.<key>.links.<link>`.
// todo: the label still waits for the client to confirm it (shown with a TODO(client) marker).
export type NavLink = { key: string; href: string; todo?: boolean };
export type NavSection = { key: string; href: string; links: NavLink[] };

export const navSections: NavSection[] = [
  {
    key: "about",
    href: "/about",
    links: [
      { key: "mission", href: "/about/mission" },
      { key: "clusters", href: "/about/clusters" },
      { key: "how", href: "/about/how" },
      { key: "charter", href: "/about/charter" },
      { key: "team", href: "/about/team" },
      { key: "president", href: "/president" },
      { key: "symbols", href: "/about/symbols" },
      { key: "docs", href: "/about/docs" },
    ],
  },
  {
    key: "brics",
    href: "/brics",
    links: [
      { key: "what", href: "/brics#what" },
      { key: "countries", href: "/brics#countries" },
      { key: "history", href: "/brics#history", todo: true },
      { key: "bank", href: "/brics#bank" },
      { key: "kazakhstan", href: "/brics#kazakhstan" },
      { key: "business", href: "/brics#business" },
      { key: "alembiz", href: "/brics#alembiz" },
      { key: "video", href: "/brics#video" },
    ],
  },
  {
    key: "projects",
    href: "/projects",
    links: [
      { key: "business", href: "/projects#business" },
      { key: "cities", href: "/projects#cities" },
      { key: "education", href: "/projects#education" },
      { key: "culture", href: "/projects#culture" },
      { key: "health", href: "/projects#health" },
      { key: "agro", href: "/projects#agro" },
      { key: "international", href: "/projects#international" },
    ],
  },
  {
    key: "members",
    href: "/members",
    links: [
      { key: "clusters", href: "/members#filters" },
      { key: "regions", href: "/members#map" },
      { key: "countries", href: "/members#f-country" },
      { key: "communities", href: "/members#f-community" },
    ],
  },
  {
    key: "events",
    href: "/events",
    links: [
      { key: "inauguration", href: "/events/inauguration" },
      { key: "roundtable", href: "/events#roundtable" },
      { key: "calendar", href: "/events#calendar" },
    ],
  },
  {
    key: "media",
    href: "/media",
    links: [
      { key: "news", href: "/media#news" },
      { key: "video", href: "/media#video" },
      { key: "photo", href: "/media#photo" },
      { key: "presskit", href: "/media#presskit" },
      { key: "accreditation", href: "/media#accreditation" },
    ],
  },
  {
    key: "membership",
    href: "/membership",
    links: [
      { key: "why", href: "/membership#why" },
      { key: "levels", href: "/membership#levels" },
      { key: "how", href: "/membership#how" },
      { key: "faq", href: "/membership#faq" },
      { key: "apply", href: "/membership/apply" },
    ],
  },
];

// Sections that have their own page; the rest render the "coming soon" placeholder.
export const builtSections: string[] = ["brics", "membership", "members", "projects", "events", "media"];

// Top-level sections that exist as routes (placeholders until each page is built).
export const topSections = [
  ...navSections.map((s) => s.key).filter((key) => !builtSections.includes(key)),
  "investors",
  "contacts",
  "privacy",
  "terms",
  "cookies",
  "legal-status",
] as const;

// Every sub-route that appears in the menus, as [section, ...rest] segments.
export const subRoutes: string[][] = navSections
  .filter((s) => !builtSections.includes(s.key))
  .flatMap((s) =>
  s.links
    .map((l) => l.href.split("/").filter(Boolean))
    .filter((segments) => segments.length > 1 && segments[0] === s.key),
);
