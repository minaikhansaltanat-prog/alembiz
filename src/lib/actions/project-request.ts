"use server";

import { headers } from "next/headers";
import { projectBySlug } from "@/data/projects";
import { getCrm } from "@/lib/crm/adapter";
import { str, validateProjectRequest, type ProjectRequest, type ProjectResult } from "@/lib/projects/request";
import { rateLimited } from "@/lib/rate-limit";

// Content plan 6.1: project CTA → CRM lead tagged with the project, so the project office sees where it came from.
export async function submitProjectRequest(slug: string, input: unknown, honeypot: string, locale: string): Promise<ProjectResult> {
  if (honeypot) return { status: "ok" };
  const project = projectBySlug(slug);
  if (!project) return { status: "error", errors: {}, server: "crm" };

  const h = await headers();
  const ip = (h.get("x-forwarded-for") ?? h.get("x-real-ip") ?? "local").split(",")[0].trim();
  if (rateLimited(`project:${ip}`)) return { status: "error", errors: {}, server: "rate" };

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
  const errors = validateProjectRequest(r);
  if (Object.keys(errors).length) return { status: "error", errors };

  const result = await getCrm().createLead({
    name: r.name,
    phone: r.phone,
    email: r.email,
    cluster: String(project.cluster),
    locale: locale.slice(0, 8),
    source: `project:${project.slug}`,
    kind: "project-request",
    tags: ["project", `project:${project.key}`, `intent:${r.intent}`],
    details: { project: project.key, intent: r.intent, organization: r.organization, message: r.message, consentPd: "yes", consentAt: new Date().toISOString() },
  });
  if (!result.ok) return { status: "error", errors: {}, server: "crm" };
  return { status: "ok" };
}
