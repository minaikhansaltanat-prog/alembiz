import { randomUUID } from "node:crypto";
import { fetchJson, withRetry, type RetryOptions } from "./retry";
import { CrmPermanentError, leadComment, leadTitle, type CrmAdapter, type CrmResult, type Lead } from "./types";

/**
 * amoCRM: leads go to "Unsorted" as a web form, POST {base}/api/v4/leads/unsorted/forms.
 * AMOCRM_BASE_URL is https://<account>.amocrm.ru (or .kommo.com); AMOCRM_ACCESS_TOKEN is a
 * long-lived integration token (secret). Optional: AMOCRM_PIPELINE_ID.
 */
export class AmoCrm implements CrmAdapter {
  readonly name = "amocrm";
  private readonly endpoint: string;

  constructor(baseUrl: string, private readonly token: string, private readonly retry: RetryOptions = {}) {
    if (!/^https:\/\//.test(baseUrl)) throw new Error("AMOCRM_BASE_URL must be an https URL");
    if (!token) throw new Error("AMOCRM_ACCESS_TOKEN is empty");
    this.endpoint = baseUrl.replace(/\/+$/, "") + "/api/v4/leads/unsorted/forms";
  }

  async createLead(lead: Lead): Promise<CrmResult> {
    // One uid per lead, reused across retries, so a repeated POST is recognisable in amoCRM.
    const uid = randomUUID();
    const contactFields = [
      { field_code: "PHONE", values: [{ value: lead.phone, enum_code: "WORK" }] },
      ...(lead.email ? [{ field_code: "EMAIL", values: [{ value: lead.email, enum_code: "WORK" }] }] : []),
    ];
    const pipeline = Number(process.env.AMOCRM_PIPELINE_ID);
    const body = [
      {
        source_name: "alembiz.org",
        source_uid: uid,
        ...(pipeline ? { pipeline_id: pipeline } : {}),
        created_at: Math.floor(Date.now() / 1000),
        _embedded: {
          leads: [{ name: leadTitle(lead), _embedded: { tags: (lead.tags ?? []).map((name) => ({ name })) } }],
          contacts: [{ name: lead.name, custom_fields_values: contactFields }],
        },
        metadata: {
          form_id: lead.kind ?? "lead",
          form_name: leadComment(lead).slice(0, 4000),
          form_page: lead.source,
          form_sent_at: Math.floor(Date.now() / 1000),
        },
      },
    ];
    try {
      const data = (await withRetry(
        (signal) =>
          fetchJson(
            this.endpoint,
            { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.token}` }, body: JSON.stringify(body) },
            signal,
          ),
        this.retry,
      )) as { _embedded?: { unsorted?: { uid?: string }[] } };
      const id = data._embedded?.unsorted?.[0]?.uid;
      if (!id) throw new CrmPermanentError("no unsorted uid");
      return { ok: true, id };
    } catch (err) {
      console.error("[crm:amocrm] lead not created", (err as Error).message);
      return { ok: false };
    }
  }
}
