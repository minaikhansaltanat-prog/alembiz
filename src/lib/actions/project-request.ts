"use server";

import { headers } from "next/headers";
import { projectBySlug } from "@/data/projects";
import { getCrm } from "@/lib/crm/adapter";
import { parseTarget, str, validateProjectRequest, type ProjectRequest, type ProjectResult } from "@/lib/projects/request";
import { rateLimited } from "@/lib/rate-limit";

const leadKind = { project: "project-request", event: "event-registration", media: "media-request" } as const;

// Request form → CRM lead tagged with its target, so the right office sees where it came from.
export async function submitRequest(target: string, input: unknown, honeypot: string, locale: string): Promise<ProjectResult> {
  if (honeypot) return { status: "ok" };
  const t = parseTarget(target);
  if (!t) return { status: "error", errors: {}, server: "crm" };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "local").split(",")[0].trim();
  if (rateLimited(`request:${ip}`)) return { status: "error", errors: {}, server: "rate" };

  const o = (input ?? {}) as Record<string, unknown>;
  const r: ProjectRequest = {
    intent: str(o.intent, 20),
    name: str(o.name, 120),
    organization: str(o.organization, 160),
    email: str(o.email, 160),
    phone: str(o.phone, 24),
    message: str(o.message, 2000),
    consent: o.consent === true,
  };
  const errors = validateProjectRequest(r, t.kind);
  if (Object.keys(errors).length) return { status: "error", errors };

  const project = t.kind === "project" ? projectBySlug(t.key) : undefined;
  const result = await getCrm().createLead({
    name: r.name,
    phone: r.phone,
    email: r.email,
    cluster: project ? String(project.cluster) : "",
    locale: locale.slice(0, 8),
    source: target,
    kind: leadKind[t.kind],
    tags: [t.kind, `${t.kind}:${project?.key ?? t.key}`, `intent:${r.intent}`],
    details: { target, intent: r.intent, organization: r.organization, message: r.message, consentPd: "yes", consentAt: new Date().toISOString() },
  });
  if (!result.ok) return { status: "error", errors: {}, server: "crm" };
  return { status: "ok" };
}
