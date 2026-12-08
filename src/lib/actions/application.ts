"use server";

import { headers } from "next/headers";
import { toE164 } from "@/data/geo";
import { getCrm } from "@/lib/crm/adapter";
import { sanitize, validate, type Errors } from "@/lib/membership/application";
import { rateLimited } from "@/lib/rate-limit";

export type ApplicationResult = { status: "ok" } | { status: "error"; errors: Errors; server?: "rate" | "crm" };

export async function submitApplication(input: unknown, honeypot: string, source: string): Promise<ApplicationResult> {
  // Honeypot: bots fill hidden fields. Answer "ok" so they learn nothing, store nothing.
  if (honeypot) return { status: "ok" };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "local").split(",")[0].trim();
  if (rateLimited(`apply:${ip}`)) return { status: "error", errors: {}, server: "rate" };

  const a = sanitize(input);
  const errors = validate(a);
  if (Object.keys(errors).length) return { status: "error", errors };

  const result = await getCrm().createLead({
    name: a.fullName,
    phone: toE164(a.phoneCountry, a.phone) ?? a.phone,
    email: a.email,
    cluster: a.cluster,
    locale: a.language,
    source: source.slice(0, 80) || "membership-apply",
    kind: "membership-application",
    tags: ["membership", `tier:${a.tier}`],
    details: {
      type: a.type,
      position: a.position,
      company: a.company,
      idNumber: a.idNumber.replace(/\s/g, ""),
      regNumber: a.regNumber,
      country: a.country,
      region: a.region,
      city: a.city,
      messenger: a.messenger,
      communities: a.communities.join(","),
      directions: a.directions.join(","),
      offer: a.offer,
      seek: a.seek,
      projects: a.projects.join(","),
      bricsCountries: a.bricsCountries.join(","),
      tier: a.tier,
      referrer: a.referrer,
      consentPd: "yes",
      consentCatalog: a.consentCatalog ? "yes" : "no",
      consentNews: a.consentNews ? "yes" : "no",
      consentAt: new Date().toISOString(),
    },
  });
  if (!result.ok) return { status: "error", errors: {}, server: "crm" };
  return { status: "ok" };
}
