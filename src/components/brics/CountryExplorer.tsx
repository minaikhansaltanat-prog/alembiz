"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

export type Kind = "member" | "invited" | "partner" | "kz";
export type Country = { id: string; kind: Kind; name: string; since?: string };

type Props = {
  countries: Country[];
  groups: { key: string; title: string; ids: string[] }[];
  legend: { k: Kind; label: string }[];
  kindText: Record<Kind, string>;
  labels: { panel: string; pick: string; data: string; dataNote: string };
  dataMark: ReactNode;
  initial: string;
  /** The server-rendered map: its marked paths carry data-id. */
  children: ReactNode;
};

// The map is rendered on the server; this shell only tracks the chosen country and highlights its path.
// Clicking the map is a pointer shortcut: the country chips are the keyboard and screen-reader route.
export function CountryExplorer({ countries, groups, legend, kindText, labels, dataMark, initial, children }: Props) {
  const [id, setId] = useState(initial);
  const mapRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const byId = new Map(countries.map((c) => [c.id, c]));
  const current = byId.get(id) ?? countries[0];

  // On narrow screens the panel sits above the chips, so a pick can leave it off-screen.
  // "nearest" is a no-op while it is visible; html scroll-behavior and scroll-padding-top already handle
  // motion preference and the fixed header. The sticky desktop panel stays on screen and must not nudge the page.
  const pick = (next: string) => {
    setId(next);
    const panel = panelRef.current;
    if (panel && getComputedStyle(panel).position !== "sticky") panel.scrollIntoView({ block: "nearest" });
  };

  useEffect(() => {
    const root = mapRef.current;
    if (!root) return;
    root.querySelector(".is-selected")?.classList.remove("is-selected");
    root.querySelector(`[data-id="${id}"]`)?.classList.add("is-selected");
  }, [id]);

  return (
    <div>
      <div className="explorer">
        <div>
          <div
            ref={mapRef}
            role="presentation"
            className="card map-card"
            onClick={(e) => {
              const hit = (e.target as Element).closest<SVGElement>("[data-id]");
              if (hit?.dataset.id) pick(hit.dataset.id);
            }}
          >
            {children}
          </div>
          <ul className="mt-5 flex list-none flex-wrap gap-x-6 gap-y-3 p-0 text-sm text-muted">
            {legend.map(({ k, label }) => (
              <li key={k} className="flex items-center gap-2.5">
                <span className="swatch" data-k={k} aria-hidden />
                {label}
              </li>
            ))}
          </ul>
        </div>

        <section ref={panelRef} aria-label={labels.panel} aria-live="polite" className="card explorer__panel">
          <h3 className="h3 flex items-center gap-3">
            <span className="swatch" data-k={current.kind} aria-hidden />
            {current.name}
          </h3>
          <p className="mt-4 text-base">{kindText[current.kind]}</p>
          {current.since ? <p className="mt-2 text-base text-muted">{current.since}</p> : null}
          <dl className="mt-6 border-t border-rule pt-5">
            <dt className="eyebrow">{labels.data}</dt>
            <dd className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
              {dataMark}
              <span>{labels.dataNote}</span>
            </dd>
          </dl>
        </section>
      </div>

      <div className="mt-9 grid gap-x-6 gap-y-8 border-t border-rule pt-8 sm:grid-cols-3" role="group" aria-label={labels.pick}>
        {groups.map((g) => (
          <div key={g.key}>
            <h3 className="eyebrow">{g.title}</h3>
            <ul className="mt-3 flex list-none flex-wrap gap-2 p-0">
              {g.ids.map((cid) => {
                const c = byId.get(cid);
                return c ? (
                  <li key={cid}>
                    <button type="button" className="chip" data-kind={c.kind} aria-pressed={cid === id} onClick={() => pick(cid)}>
                      {c.name}
                    </button>
                  </li>
                ) : null;
              })}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
