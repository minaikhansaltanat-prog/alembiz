// CRM adapter boundary (TZ 5.4 / CLAUDE.md step 5). Forms never talk to a CRM directly.
// TODO(client): implement the chosen provider and select it with CRM_PROVIDER:
//   - Bitrix24: REST webhook, crm.lead.add
//   - amoCRM: OAuth 2.0, POST /api/v4/leads/unsorted/forms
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
  createLead(lead: Lead): Promise<CrmResult>;
}

class StubCrm implements CrmAdapter {
  async createLead(lead: Lead): Promise<CrmResult> {
    // In production a missing CRM must fail loudly: the visitor must never be told a request was sent when nothing stored it.
    if (process.env.NODE_ENV === "production") return { ok: false };
    // No personal data in logs.
    console.info("[crm:stub] lead accepted, not stored", { kind: lead.kind ?? "lead", cluster: lead.cluster, locale: lead.locale, source: lead.source });
    return { ok: true, id: "stub" };
  }
}

export function getCrm(): CrmAdapter {
  return new StubCrm();
}
