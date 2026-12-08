"use server";

import { locales } from "@/i18n/routing";
import { getCrm } from "@/lib/crm/adapter";

export type LeadField = "name" | "phone" | "cluster" | "consent" | "server";
export type LeadState =
  | { status: "idle" }
  | { status: "ok" }
  | { status: "error"; fields: Partial<Record<LeadField, true>>; values: { name: string; phone: string; cluster: string } };

const CLUSTERS = ["1", "2", "3", "4", "5", "unknown"];

const text = (data: FormData, key: string) => {
  const v = data.get(key);
  return typeof v === "string" ? v.trim() : "";
};

export async function submitLead(_prev: LeadState, data: FormData): Promise<LeadState> {
  // Honeypot: bots fill hidden fields. Answer "ok" so they learn nothing, store nothing.
  if (text(data, "website")) return { status: "ok" };

  const name = text(data, "name").slice(0, 120);
  const phoneRaw = text(data, "phone").slice(0, 40);
  const phone = phoneRaw.replace(/[\s\-().]/g, "");
  const cluster = text(data, "cluster");
  const locale = text(data, "locale");
  const consent = data.get("consent") === "on";

  const fields: Partial<Record<LeadField, true>> = {};
  if (name.length < 2) fields.name = true;
  if (!/^\+?[1-9]\d{7,14}$/.test(phone)) fields.phone = true;
  if (!CLUSTERS.includes(cluster)) fields.cluster = true;
  if (!consent) fields.consent = true;

  const values = { name, phone: phoneRaw, cluster };
  if (Object.keys(fields).length) return { status: "error", fields, values };

  const result = await getCrm().createLead({
    name,
    phone,
    cluster,
    locale: (locales as readonly string[]).includes(locale) ? locale : "ru",
    source: "home-lead-form",
  });
  if (!result.ok) return { status: "error", fields: { server: true }, values };
  return { status: "ok" };
}
