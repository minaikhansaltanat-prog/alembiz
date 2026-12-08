import type { CSSProperties } from "react";

/** Entrance animation delay for `.rise` (hero, above the fold). */
export const d = (ms: number) => ({ "--d": `${ms}ms` }) as CSSProperties;
/** Scroll-reveal delay for `[data-reveal]` elements. */
export const rd = (ms: number) => ({ "--reveal-delay": `${ms}ms` }) as CSSProperties;
