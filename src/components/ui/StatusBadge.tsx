import { useTranslations } from "next-intl";
import type { ProjectStatus } from "@/data/projects";

// Rule 5: every project carries a status badge (Concept / Preparation / Pilot / Active).
export function StatusBadge({ status }: { status: ProjectStatus }) {
  const t = useTranslations("common.status");
  return (
    <span className="badge" data-status={status}>
      {t(status)}
    </span>
  );
}
