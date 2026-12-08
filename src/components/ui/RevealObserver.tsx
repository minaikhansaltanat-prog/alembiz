"use client";

import { useEffect } from "react";

// One global observer for every [data-reveal] element. The hidden state (class `reveal-ready`) is switched on only
// after the observer's first report, in the same task that marks everything already on screen, so there is no flash,
// no-JS keeps content visible, and nothing here reads layout (no forced reflow during hydration).
export function RevealObserver() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    let ready = false;

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-in");
            io.unobserve(entry.target);
          }
        }
        if (!ready) {
          ready = true;
          root.classList.add("reveal-ready");
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => io.observe(el));

    return () => {
      io.disconnect();
      root.classList.remove("reveal-ready");
    };
  }, []);
  return null;
}
