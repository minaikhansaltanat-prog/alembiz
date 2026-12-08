import { projectBySlug } from "@/data/projects";

// One request form for project CTAs (content plan 6.1), event registration (TZ 5.8) and media requests (TZ 5.9).
// A target says where the request belongs: "project:<slug>", "event:<key>" or "media:press".
export const intentsByKind = {
  project: ["join", "partner", "invest", "question"],
  event: ["participant", "exhibitor", "investor", "media"],
  media: ["accreditation", "interview", "materials", "question"],
} as const;
export type RequestKind = keyof typeof intentsByKind;
export const eventKeys = ["inauguration", "roundtable"] as const;

export type ProjectRequest = { intent: string; name: string; organization: string; email: string; phone: string; message: string; consent: boolean };
export type ProjectErrors = Partial<Record<keyof ProjectRequest, "required" | "email" | "phone" | "consent">>;
export type ProjectResult = { status: "ok" } | { status: "error"; errors: ProjectErrors; server?: "rate" | "crm" };

export const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Parses a target; null when it names nothing real. */
export function parseTarget(target: string): { kind: RequestKind; key: string } | null {
  const [kind, key = ""] = target.split(":");
  if (kind === "project" && projectBySlug(key)) return { kind, key };
  if (kind === "event" && (eventKeys as readonly string[]).includes(key)) return { kind, key };
  if (kind === "media" && key === "press") return { kind, key };
  return null;
}

export function validateProjectRequest(r: ProjectRequest, kind: RequestKind = "project"): ProjectErrors {
  const e: ProjectErrors = {};
  if (!(intentsByKind[kind] as readonly string[]).includes(r.intent)) e.intent = "required";
  if (r.name.length < 2) e.name = "required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email)) e.email = r.email ? "email" : "required";
  if (r.phone && !/^\+?[\d\s()-]{7,20}$/.test(r.phone)) e.phone = "phone";
  if (r.message.length < 5) e.message = "required";
  if (!r.consent) e.consent = "consent";
  return e;
}
