"use client";

import { useEffect, useState } from "react";

type Labels = { label: string; days: string; hours: string; minutes: string };

// Content plan, home block 9: a timer to the inauguration. Rendered only once the date is announced.
export function Countdown({ date, labels }: { date: string; labels: Labels }) {
  const target = new Date(date).getTime();
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    setNow(Date.now());
    const id = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(id);
  }, []);
  const left = Math.max(0, (target - (now ?? target)) / 60_000);
  const parts = [
    [Math.floor(left / 1440), labels.days],
    [Math.floor((left % 1440) / 60), labels.hours],
    [Math.floor(left % 60), labels.minutes],
  ] as const;
  return (
    <div>
      <p className="eyebrow">{labels.label}</p>
      <p className="mt-2 flex gap-4 font-heading text-3xl font-bold" aria-live="off">
        {parts.map(([n, l]) => (
          <span key={l}>
            {now === null ? "—" : n} <span className="text-base font-semibold opacity-80">{l}</span>
          </span>
        ))}
      </p>
    </div>
  );
}
