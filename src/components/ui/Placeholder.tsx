import { useTranslations } from "next-intl";

// Rule 5: no invented figures, participants or partners. Missing client data is marked, never faked.
// `what` says what is missing or who must confirm it; it replaces the generic tooltip and is read by screen readers.
export function Placeholder({ what }: { what?: string }) {
  const t = useTranslations("common");
  return (
    <span className="todo" title={what ?? t("placeholderHint")}>
      {t("placeholder")}
      {what ? <span className="sr-only">: {what}</span> : null}
    </span>
  );
}
