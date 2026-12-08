import { Info } from "lucide-react";
import { useTranslations } from "next-intl";
import { loose } from "@/lib/t";
import { Placeholder } from "./Placeholder";

// Rule 2: required on every page that mentions BRICS, UN or SCO. The text is fixed by the content plan.
// A locale can add `disclaimer.todo` while its wording still waits for a lawyer; the marker then shows next to the text.
export function StatusDisclaimer({ variant = "strip", className = "" }: { variant?: "strip" | "block"; className?: string }) {
  const t = useTranslations("disclaimer");
  // `todo` exists only in a locale whose wording still waits for a lawyer, so it is not part of the typed catalogue.
  const todo = (t as unknown as { has: (key: string) => boolean }).has("todo") ? loose(t)("todo") : null;
  return (
    <div role="note" aria-label={t("label")} className={`disclaimer ${variant === "block" ? "disclaimer--block" : ""} ${className}`}>
      <Info aria-hidden size={18} className="mt-[3px] shrink-0 text-gold-ink" />
      <p>
        {t("text")}
        {todo ? (
          <>
            {" "}
            <Placeholder what={todo} />
          </>
        ) : null}
      </p>
    </div>
  );
}
