import { fetchJson, withRetry, type RetryOptions } from "./retry";
import { CrmPermanentError, leadComment, leadTitle, type CrmAdapter, type CrmResult, type Lead } from "./types";

/**
 * Bitrix24 via an inbound REST webhook: POST {webhook}/crm.lead.add.json.
 * BITRIX24_WEBHOOK_URL looks like https://<portal>.bitrix24.kz/rest/<user>/<token>/ and is a secret.
 * Optional: BITRIX24_SOURCE_ID (default WEB), BITRIX24_ASSIGNED_BY_ID.
 */
export class Bitrix24Crm implements CrmAdapter {
  readonly name = "bitrix24";
  private readonly endpoint: string;

  constructor(webhookUrl: string, private readonly retry: RetryOptions = {}) {
    if (!/^https:\/\//.test(webhookUrl)) throw new Error("BITRIX24_WEBHOOK_URL must be an https URL");
    this.endpoint = webhookUrl.replace(/\/?$/, "/") + "crm.lead.add.json";
  }

  async createLead(lead: Lead): Promise<CrmResult> {
    const fields: Record<string, unknown> = {
      TITLE: leadTitle(lead),
      NAME: lead.name,
      PHONE: [{ VALUE: lead.phone, VALUE_TYPE: "WORK" }],
      ...(lead.email ? { EMAIL: [{ VALUE: lead.email, VALUE_TYPE: "WORK" }] } : {}),
      SOURCE_ID: process.env.BITRIX24_SOURCE_ID || "WEB",
      SOURCE_DESCRIPTION: `${lead.source} (${lead.locale})`,
      COMMENTS: leadComment(lead),
      ...(process.env.BITRIX24_ASSIGNED_BY_ID ? { ASSIGNED_BY_ID: Number(process.env.BITRIX24_ASSIGNED_BY_ID) } : {}),
    };
    try {
      const data = (await withRetry(
        (signal) =>
          fetchJson(
            this.endpoint,
            { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fields, params: { REGISTER_SONET_EVENT: "Y" } }) },
            signal,
          ),
        this.retry,
      )) as { result?: number | string; error?: string };
      if (data.error || data.result == null) throw new CrmPermanentError(data.error ?? "no result");
      return { ok: true, id: String(data.result) };
    } catch (err) {
      console.error("[crm:bitrix24] lead not created", (err as Error).message);
      return { ok: false };
    }
  }
}
