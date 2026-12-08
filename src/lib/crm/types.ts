// Shared CRM contract. Forms build a Lead; a provider turns it into a CRM record.
export type Lead = {
  name: string;
  phone: string;
  cluster: string;
  locale: string;
  source: string;
  email?: string;
  /** what produced the lead: short form, membership application, project request */
  kind?: string;
  tags?: string[];
  /** extra form fields, flat strings so every CRM can store them */
  details?: Record<string, string>;
};

export type CrmResult = { ok: true; id: string } | { ok: false };

export interface CrmAdapter {
  readonly name: string;
  createLead(lead: Lead): Promise<CrmResult>;
}

/** Thrown for answers that must not be retried (bad credentials, rejected payload). */
export class CrmPermanentError extends Error {}

/** Human-readable title and comment shared by providers. */
export function leadTitle(lead: Lead): string {
  return `ALEMBIZ · ${lead.kind ?? "lead"} · ${lead.name}`.slice(0, 250);
}

export function leadComment(lead: Lead): string {
  const lines = [
    `kind: ${lead.kind ?? "lead"}`,
    `cluster: ${lead.cluster}`,
    `locale: ${lead.locale}`,
    `source: ${lead.source}`,
    ...(lead.tags?.length ? [`tags: ${lead.tags.join(", ")}`] : []),
    ...Object.entries(lead.details ?? {})
      .filter(([, v]) => v)
      .map(([k, v]) => `${k}: ${v}`),
  ];
  return lines.join("\n");
}
