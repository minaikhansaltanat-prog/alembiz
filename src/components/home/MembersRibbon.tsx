"use client";

import Image from "next/image";
import { useState } from "react";

type Card = { id: number; community: string };
type Props = {
  cards: Card[];
  filters: { key: string; label: string }[];
  labels: { filter: string; list: string; name: string; meta: string; empty: string; placeholder: string };
};

// Placeholder cards only: the real catalogue is filled from the CRM, and only with the member's separate consent.
export function MembersRibbon({ cards, filters, labels }: Props) {
  const [active, setActive] = useState("all");
  const shown = active === "all" ? cards : cards.filter((c) => c.community === active);

  return (
    <div>
      <div role="group" aria-label={labels.filter} className="flex flex-wrap gap-2.5">
        {filters.map((f) => (
          <button key={f.key} type="button" className="chip" aria-pressed={active === f.key} onClick={() => setActive(f.key)}>
            {f.label}
          </button>
        ))}
      </div>

      {shown.length ? (
        <ul className="ribbon mt-8 list-none" aria-label={labels.list} tabIndex={0}>
          {shown.map((c) => (
            <li key={c.id} className="card flex items-center gap-4 p-5">
              <Image
                src={`https://placehold.co/120x120/D6E0F3/233D7A.png?text=${c.id}`}
                alt=""
                width={60}
                height={60}
                unoptimized
                className="size-[60px] shrink-0 rounded-full"
              />
              <div className="min-w-0">
                <p className="font-heading text-base font-semibold">{labels.name}</p>
                <p className="mt-0.5 text-sm text-muted">{labels.meta}</p>
                <span className="todo mt-2">{labels.placeholder}</span>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-8 rounded-2xl border border-dashed border-rule-strong p-8 text-muted" role="status">
          {labels.empty}
        </p>
      )}
    </div>
  );
}
