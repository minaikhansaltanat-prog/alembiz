import type { ComponentProps } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "@/i18n/navigation";

type Props = Omit<ComponentProps<typeof Link>, "className"> & {
  variant?: "primary" | "gold" | "outline";
  size?: "md" | "sm";
  arrow?: boolean;
  className?: string;
};

export function LinkButton({ variant = "primary", size = "md", arrow = false, className = "", children, ...rest }: Props) {
  return (
    <Link className={`btn btn-${variant} ${size === "sm" ? "btn-sm" : ""} ${className}`} {...rest}>
      {children}
      {arrow && <ArrowRight aria-hidden size={18} strokeWidth={2.2} className="rtl-flip" />}
    </Link>
  );
}

export function ArrowLink({ className = "", children, ...rest }: Omit<ComponentProps<typeof Link>, "className"> & { className?: string }) {
  return (
    <Link className={`arrow-link ${className}`} {...rest}>
      {children}
      <ArrowRight aria-hidden size={18} strokeWidth={2.2} className="rtl-flip" />
    </Link>
  );
}
