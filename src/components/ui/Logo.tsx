import type { CSSProperties } from "react";

// The traced logo is used as a CSS mask, so it takes the surrounding text color (white on navy, navy on paper).
const ratio = { lockup: 2520.8 / 714, mark: 607 / 714, full: 881 / 942.7 } as const;

type Props = {
  variant?: keyof typeof ratio;
  /** Rendered height in px. */
  height?: number;
  label?: string;
  className?: string;
};

export function Logo({ variant = "lockup", height = 36, label = "ALEMBIZ", className }: Props) {
  const url = `url(/brand/logo-${variant}.svg)`;
  const style: CSSProperties = {
    height,
    width: Math.round(height * ratio[variant]),
    backgroundColor: "currentColor",
    WebkitMaskImage: url,
    maskImage: url,
    WebkitMaskRepeat: "no-repeat",
    maskRepeat: "no-repeat",
    WebkitMaskSize: "contain",
    maskSize: "contain",
    WebkitMaskPosition: "center",
    maskPosition: "center",
  };
  return <span role="img" aria-label={label} className={`inline-block shrink-0 ${className ?? ""}`} style={style} />;
}
