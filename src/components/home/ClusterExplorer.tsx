"use client";

import { useRef, useState } from "react";

export type ClusterView = {
  id: number;
  roman: string;
  name: string;
  color: string;
  directions: { n: number; name: string }[];
};

type Props = {
  clusters: ClusterView[];
  labels: { tabs: string; directions: string; count: string };
};

// Tabs pattern (WAI-ARIA): roving tabindex, arrow keys, Home/End.
export function ClusterExplorer({ clusters, labels }: Props) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = clusters[active];

  const move = (to: number) => {
    const next = (to + clusters.length) % clusters.length;
    setActive(next);
    refs.current[next]?.focus();
  };

  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    switch (e.key) {
      case "ArrowDown":
      case "ArrowRight":
        e.preventDefault();
        move(i + 1);
        break;
      case "ArrowUp":
      case "ArrowLeft":
        e.preventDefault();
        move(i - 1);
        break;
      case "Home":
        e.preventDefault();
        move(0);
        break;
      case "End":
        e.preventDefault();
        move(clusters.length - 1);
        break;
    }
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-10">
      <div role="tablist" aria-label={labels.tabs} className="tablist" data-orientation="vertical">
        {clusters.map((c, i) => (
          <button
            key={c.id}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`cluster-tab-${c.id}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={i === active}
            aria-controls="cluster-panel"
            tabIndex={i === active ? 0 : -1}
            style={{ "--tab-color": c.color } as React.CSSProperties}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            <span className="tab__dot" aria-hidden />
            <span className="font-heading text-xs font-bold tracking-wider text-gold-ink">{c.roman}</span>
            <span>{c.name}</span>
          </button>
        ))}
      </div>

      <div
        id="cluster-panel"
        role="tabpanel"
        aria-labelledby={`cluster-tab-${current.id}`}
        tabIndex={0}
        className="card p-6 md:p-9"
        style={{ minHeight: 360 }}
      >
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
          <h3 className="h3 max-w-xl">{current.name}</h3>
          <p className="text-sm font-semibold text-gold-ink">
            {current.directions.length} {labels.count}
          </p>
        </div>
        <div className="mt-2 h-1 w-16 rounded-full" style={{ background: current.color }} aria-hidden />
        <ul className="dir-grid mt-7" aria-label={labels.directions}>
          {current.directions.map((d) => (
            <li key={d.n} className="dir-item">
              <span className="dir-item__n">{String(d.n).padStart(2, "0")}</span>
              <span>{d.name}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
