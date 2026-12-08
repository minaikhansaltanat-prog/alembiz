"use client";

import { Check } from "lucide-react";
import { useRef, useState } from "react";
import { Link } from "@/i18n/navigation";

export type Audience = { key: string; tab: string; promise: string; cta: string; href: string; points: string[] };

export function AudienceTabs({ items, label }: { items: Audience[]; label: string }) {
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = items[active];

  const move = (to: number) => {
    const next = (to + items.length) % items.length;
    setActive(next);
    refs.current[next]?.focus();
  };
  const onKeyDown = (e: React.KeyboardEvent, i: number) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") {
      e.preventDefault();
      move(i + 1);
    } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
      e.preventDefault();
      move(i - 1);
    } else if (e.key === "Home") {
      e.preventDefault();
      move(0);
    } else if (e.key === "End") {
      e.preventDefault();
      move(items.length - 1);
    }
  };

  return (
    <div>
      <div role="tablist" aria-label={label} className="tablist" data-wrap>
        {items.map((a, i) => (
          <button
            key={a.key}
            ref={(el) => {
              refs.current[i] = el;
            }}
            id={`aud-tab-${a.key}`}
            type="button"
            role="tab"
            className="tab"
            aria-selected={i === active}
            aria-controls="aud-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onKeyDown={(e) => onKeyDown(e, i)}
          >
            {a.tab}
          </button>
        ))}
      </div>

      <div id="aud-panel" role="tabpanel" aria-labelledby={`aud-tab-${current.key}`} tabIndex={0} className="card mt-4 grid gap-8 p-6 md:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)] md:gap-12 md:p-10" style={{ minHeight: 320 }}>
        <div className="flex flex-col items-start justify-between gap-8">
          <h3 className="h3 max-w-lg">{current.promise}</h3>
          <Link href={current.href} className="btn btn-primary">
            {current.cta}
          </Link>
        </div>
        <ul className="grid list-none content-start gap-3.5 p-0">
          {current.points.map((p) => (
            <li key={p} className="flex gap-3 text-base">
              <span aria-hidden className="mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-gold-100 text-gold-700">
                <Check size={14} strokeWidth={3} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
