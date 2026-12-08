"use client";

import { BadgeCheck, MapPin, Search, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "@/i18n/navigation";

type Option = { value: string; label: string };

export type MemberView = {
  slug: string;
  name: string;
  initials: string;
  kind: string;
  communities: string[];
  communityLabels: string[];
  cluster: string;
  clusterLabel: string;
  directions: string[];
  directionLabels: string[];
  country: string;
  place: string;
  region?: string;
  tier: string;
  tierLabel: string;
  verified: boolean;
  projects: string[];
};

type Filters = { q: string; cluster: string; direction: string; community: string; region: string; country: string; tier: string; project: string; verified: boolean };
const empty: Filters = { q: "", cluster: "", direction: "", community: "", region: "", country: "", tier: "", project: "", verified: false };
const keys = Object.keys(empty) as (keyof Filters)[];

type Props = {
  members: MemberView[];
  options: {
    clusters: Option[];
    directions: (Option & { cluster: string })[];
    communities: Option[];
    regions: Option[];
    countries: Option[];
    tiers: Option[];
    projects: Option[];
  };
  map: { width: number; height: number; outline: string; points: { code: string; kind: string; x: number; y: number }[] };
  labels: Record<string, string>;
};

// Kazakh and Russian Cyrillic to Latin, so "Almaty" finds "Алматы" and "Qaraǵandy" finds "Қарағанды" (TZ 5.4 transliteration).
const translit: Record<string, string> = {
  а: "a", ә: "a", б: "b", в: "v", г: "g", ғ: "g", д: "d", е: "e", ё: "e", ж: "zh", з: "z", и: "i", й: "i", к: "k", қ: "q", л: "l", м: "m",
  н: "n", ң: "n", о: "o", ө: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ұ: "u", ү: "u", ф: "f", х: "h", һ: "h", ц: "ts", ч: "ch", ш: "sh",
  щ: "sh", ъ: "", ы: "y", і: "i", ь: "", э: "e", ю: "yu", я: "ya",
};
const norm = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[а-яёәғқңөұүһі]/g, (c) => translit[c] ?? c)
    .replace(/[kq]/g, "k")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

export function Directory({ members, options, map, labels }: Props) {
  const [f, setF] = useState<Filters>(empty);

  // Filters live in the query string, so a filtered list can be shared and the map links work (?region=almaty).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const init = { ...empty };
    for (const k of keys) {
      const v = params.get(k);
      if (v) (init as Record<string, unknown>)[k] = k === "verified" ? v === "1" : v;
    }
    setF(init);
  }, []);
  useEffect(() => {
    const params = new URLSearchParams();
    for (const k of keys) if (f[k]) params.set(k, k === "verified" ? "1" : String(f[k]));
    const qs = params.toString();
    window.history.replaceState(null, "", `${window.location.pathname}${qs ? `?${qs}` : ""}${window.location.hash}`);
  }, [f]);

  const set = <K extends keyof Filters>(k: K, v: Filters[K]) => setF((prev) => ({ ...prev, [k]: v, ...(k === "cluster" ? { direction: "" } : {}) }));

  const index = useMemo(
    () => members.map((m) => ({ m, text: norm([m.name, m.kind, m.place, m.clusterLabel, ...m.directionLabels, ...m.communityLabels].join(" ")) })),
    [members],
  );

  // Everything except the region filter, so the map shows how many members each region would add.
  const base = useMemo(() => {
    const words = norm(f.q).split(" ").filter(Boolean);
    return index
      .filter(({ m, text }) => {
        if (words.length && !words.every((w) => text.includes(w))) return false;
        if (f.cluster && m.cluster !== f.cluster) return false;
        if (f.direction && !m.directions.includes(f.direction)) return false;
        if (f.community && !m.communities.includes(f.community)) return false;
        if (f.country && m.country !== f.country) return false;
        if (f.tier && m.tier !== f.tier) return false;
        if (f.project && !m.projects.includes(f.project)) return false;
        if (f.verified && !m.verified) return false;
        return true;
      })
      .map(({ m }) => m);
  }, [index, f]);
  const shown = f.region ? base.filter((m) => m.region === f.region) : base;
  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const m of base) if (m.region) c[m.region] = (c[m.region] ?? 0) + 1;
    return c;
  }, [base]);
  const regionName = (code: string) => options.regions.find((r) => r.value === code)?.label ?? code;
  const active = keys.filter((k) => f[k]).length;

  const select = (k: keyof Filters, list: Option[], label: string) => (
    <div className="field">
      <label htmlFor={`f-${k}`}>{label}</label>
      <select id={`f-${k}`} className="input scroll-mt-40" value={String(f[k])} onChange={(e) => set(k, e.target.value as never)}>
        <option value="">{labels.all}</option>
        {list.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );

  return (
    <div className="grid gap-10">
      <div id="map" className="hidden scroll-mt-28 md:block">
        <h2 className="h3">{labels.mapTitle}</h2>
        <p className="mt-2 max-w-3xl text-base text-muted">{labels.mapLead}</p>
        <div className="kzmap card mt-6" style={{ aspectRatio: `${map.width} / ${map.height}` }}>
          <svg viewBox={`0 0 ${map.width} ${map.height}`} aria-hidden className="absolute inset-0 h-full w-full">
            <path d={map.outline} className="kzmap__land" />
          </svg>
          {map.points.map((p) => {
            const n = counts[p.code] ?? 0;
            const on = f.region === p.code;
            return (
              <button
                key={p.code}
                type="button"
                className="kzmap__pin"
                data-kind={p.kind}
                data-empty={n === 0 || undefined}
                aria-pressed={on}
                aria-label={`${regionName(p.code)}: ${n}`}
                title={regionName(p.code)}
                style={{ left: `${(p.x / map.width) * 100}%`, top: `${(p.y / map.height) * 100}%` }}
                onClick={() => set("region", on ? "" : p.code)}
              >
                {n}
              </button>
            );
          })}
        </div>
      </div>

      <div id="filters" className="scroll-mt-28">
        <h2 className="sr-only">{labels.filtersTitle}</h2>
        <div className="field">
          <label htmlFor="f-q">{labels.search}</label>
          <div className="relative">
            <Search aria-hidden size={20} className="pointer-events-none absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
            <input id="f-q" type="search" className="input !ps-12" value={f.q} placeholder={labels.searchPlaceholder} onChange={(e) => set("q", e.target.value)} />
          </div>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {select("cluster", options.clusters, labels.cluster)}
          {select("direction", f.cluster ? options.directions.filter((d) => d.cluster === f.cluster) : options.directions, labels.direction)}
          {select("community", options.communities, labels.community)}
          {select("region", options.regions, labels.region)}
          {select("country", options.countries, labels.country)}
          {select("tier", options.tiers, labels.tier)}
          {select("project", options.projects, labels.project)}
          <div className="flex items-end">
            <label className="check min-h-[54px] items-center" htmlFor="f-verified">
              <input id="f-verified" type="checkbox" checked={f.verified} onChange={(e) => set("verified", e.target.checked)} />
              <span>{labels.verified}</span>
            </label>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5">
          <p className="font-heading text-base font-semibold" role="status" aria-live="polite">
            {labels.found.replace("{n}", String(shown.length))}
            {f.region ? (
              <span className="ms-2 inline-flex items-center gap-1 text-muted">
                <MapPin aria-hidden size={16} /> {regionName(f.region)}
              </span>
            ) : null}
          </p>
          {active ? (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => setF(empty)}>
              <X aria-hidden size={16} /> {labels.reset}
            </button>
          ) : null}
        </div>
      </div>

      {shown.length ? (
        <ul className="grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((m) => (
            <li key={m.slug}>
              <Link href={`/members/${m.slug}`} className="card card-link flex h-full flex-col gap-4 p-6">
                <span className="card-glow" aria-hidden />
                <span className="flex items-start gap-4">
                  <span aria-hidden className="avatar" data-cluster={m.cluster}>
                    {m.initials}
                  </span>
                  <span className="min-w-0">
                    <span className="h4 block">{m.name}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {m.kind} · {m.place}
                    </span>
                  </span>
                </span>
                <span className="text-sm">
                  <span className="font-semibold">{m.clusterLabel}</span>
                  <span className="text-muted"> · {m.directionLabels.join(", ")}</span>
                </span>
                <span className="mt-auto flex flex-wrap items-center gap-2">
                  <span className="tier-tag" data-tone={m.tier === "strategic" ? "gold" : m.tier === "corporate" ? "blue" : undefined}>
                    {m.tierLabel}
                  </span>
                  {m.verified ? (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-link">
                      <BadgeCheck aria-hidden size={16} /> {labels.verifiedShort}
                    </span>
                  ) : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-2xl border border-dashed border-rule-strong p-8 text-center text-base text-muted">{labels.empty}</p>
      )}
    </div>
  );
}
