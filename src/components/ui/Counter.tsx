"use client";

import { useEffect, useRef } from "react";

// Counts up once when the figure scrolls into view. The server markup already holds the final value, so no-JS,
// crawlers and reduced-motion users get the number straight away. The motion library is loaded lazily, off the critical path.
export function Counter({ value, lang, durationMs = 1400 }: { value: number; lang: string; durationMs?: number }) {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || document.documentElement.dataset.motion === "off" || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop: (() => void) | undefined;
    let gone = false;
    const io = new IntersectionObserver(async ([entry]) => {
      if (!entry?.isIntersecting) return;
      io.disconnect();
      const { animate } = await import("motion/react");
      if (gone) return;
      const controls = animate(0, value, {
        duration: durationMs / 1000,
        ease: [0.2, 0.7, 0.2, 1],
        onUpdate: (v) => {
          el.textContent = Math.round(v).toLocaleString(lang);
        },
      });
      stop = () => controls.stop();
    });
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      stop?.();
    };
  }, [value, lang, durationMs]);

  return (
    <>
      <span ref={ref} aria-hidden className="tabular-nums">
        {value.toLocaleString(lang)}
      </span>
      <span className="sr-only">{value.toLocaleString(lang)}</span>
    </>
  );
}
