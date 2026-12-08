export const projectIntents = ["join", "partner", "invest", "question"] as const;
export type ProjectIntent = (typeof projectIntents)[number];
export type ProjectRequest = { intent: string; name: string; organization: string; email: string; phone: string; message: string; consent: boolean };
export type ProjectErrors = Partial<Record<keyof ProjectRequest, "required" | "email" | "phone" | "consent">>;
export type ProjectResult = { status: "ok" } | { status: "error"; errors: ProjectErrors; server?: "rate" | "crm" };

export const str = (v: unknown, max: number) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function validateProjectRequest(r: ProjectRequest): ProjectErrors {
  const e: ProjectErrors = {};
  if (!projectIntents.includes(r.intent as ProjectIntent)) e.intent = "required";
  if (r.name.length < 2) e.name = "required";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(r.email)) e.email = r.email ? "email" : "required";
  if (r.phone && !/^\+?[\d\s()-]{7,20}$/.test(r.phone)) e.phone = "phone";
  if (r.message.length < 5) e.message = "required";
  if (!r.consent) e.consent = "consent";
  return e;
}

