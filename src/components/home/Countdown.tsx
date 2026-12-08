"use client";

import { useEffect, useState } from "react";

type Props = {
  /** ISO 8601 date of the event, or null while it is not announced. */
  iso: string | null;
  labels: { label: string; days: string; hours: string; minutes: string; seconds: string; tbd: string; placeholder: string };
};

// Time is read on the client only (Cache Components: no Date.now() while prerendering).
export function Countdown({ iso, labels }: Props) {
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    if (!iso) return;
    const tick = () => setNow(Date.now());
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, [iso]);

  const diff = iso && now !== null ? Math.max(0, Date.parse(iso) - now) : null;
  const parts =
    diff === null
      ? null
      : [
          Math.floor(diff / 86_400_000),
          Math.floor(diff / 3_600_000) % 24,
          Math.floor(diff / 60_000) % 60,
          Math.floor(diff / 1000) % 60,
        ];
  const cells = [labels.days, labels.hours, labels.minutes, labels.seconds];

  return (
    <div>
      <p className="text-sm font-semibold text-muted">{labels.label}</p>
      <div role="timer" className="mt-3 grid max-w-md grid-cols-4 gap-2.5" aria-label={labels.label}>
        {cells.map((c, i) => (
          <div key={c} className="cd-cell">
            <b>{parts ? String(parts[i]).padStart(2, "0") : "··"}</b>
            <span className="mt-1.5 block text-xs text-muted">{c}</span>
          </div>
        ))}
      </div>
      {!iso && (
        <p className="mt-3 flex flex-wrap items-center gap-3 text-sm text-muted">
          {labels.tbd} <span className="todo">{labels.placeholder}</span>
        </p>
      )}
    </div>
  );
}
