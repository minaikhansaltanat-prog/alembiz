import { appendFile, mkdir } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { randomUUID } from "node:crypto";
import type { CrmAdapter, CrmResult, Lead } from "./types";

/**
 * Default provider until the club picks a CRM. It stores every lead as one JSON line in a
 * local file (CRM_MOCK_FILE, default .data/crm-leads.jsonl, git-ignored), so a visitor is never
 * told "sent" for a request nothing kept. If the file cannot be written, it reports failure.
 * The file holds personal data: keep it off public paths and delete it after moving leads to the real CRM.
 */
export class MockCrm implements CrmAdapter {
  readonly name = "mock";
  constructor(private readonly file = resolve(process.env.CRM_MOCK_FILE || ".data/crm-leads.jsonl")) {}

  async createLead(lead: Lead): Promise<CrmResult> {
    const id = `mock-${randomUUID()}`;
    try {
      await mkdir(dirname(this.file), { recursive: true });
      await appendFile(this.file, JSON.stringify({ id, receivedAt: new Date().toISOString(), ...lead }) + "\n", { encoding: "utf8", mode: 0o600 });
    } catch (err) {
      console.error("[crm:mock] could not store lead", (err as NodeJS.ErrnoException).code ?? (err as Error).message);
      return { ok: false };
    }
    // No personal data in logs.
    console.info("[crm:mock] lead stored", { id, kind: lead.kind ?? "lead", cluster: lead.cluster, locale: lead.locale });
    return { ok: true, id };
  }
}
