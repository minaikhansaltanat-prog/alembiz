// CRM adapter boundary (TZ 6). Forms never talk to a CRM directly: they call getCrm().createLead().
// The provider is chosen by CRM_PROVIDER = mock (default) | bitrix24 | amocrm.
// Credentials come only from env (see .env.example); nothing secret lives in code.
import { AmoCrm } from "./amocrm";
import { Bitrix24Crm } from "./bitrix24";
import { MockCrm } from "./mock";
import type { CrmAdapter } from "./types";

export type { CrmAdapter, CrmResult, Lead } from "./types";

let cached: CrmAdapter | undefined;

export function createCrm(env: NodeJS.ProcessEnv = process.env): CrmAdapter {
  const provider = (env.CRM_PROVIDER || "mock").toLowerCase();
  switch (provider) {
    case "bitrix24":
      return new Bitrix24Crm(env.BITRIX24_WEBHOOK_URL ?? "");
    case "amocrm":
      return new AmoCrm(env.AMOCRM_BASE_URL ?? "", env.AMOCRM_ACCESS_TOKEN ?? "");
    case "mock":
      return new MockCrm();
    default:
      throw new Error(`Unknown CRM_PROVIDER "${provider}" (expected mock, bitrix24 or amocrm)`);
  }
}

export function getCrm(): CrmAdapter {
  return (cached ??= createCrm());
}
