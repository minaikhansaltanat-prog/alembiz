"use client";

import { CircleCheck, CircleExclamationPoint } from "lucide-react";
import { useRef, useState, useTransition } from "react";
import { Link } from "@/i18n/navigation";
import { submitRequest } from "@/lib/actions/project-request";
import { intentsByKind, validateProjectRequest, type ProjectErrors, type ProjectRequest, type RequestKind } from "@/lib/projects/request";

export type ProjectFormCopy = {
  title: string;
  lead: string;
  intent: string;
  intents: Record<string, string>;
  name: string;
  organization: string;
  email: string;
  phone: string;
  message: string;
  messageHint: string;
  consent: string;
  privacy: string;
  submit: string;
  sending: string;
  ok: string;
  errors: Record<string, string>;
};

const empty: ProjectRequest = { intent: "join", name: "", organization: "", email: "", phone: "", message: "", consent: false };
const order: (keyof ProjectRequest)[] = ["intent", "name", "email", "phone", "message", "consent"];

// Content plan 6.1 project CTA, event registration and media requests → CRM lead tagged with the target.
export function ProjectForm({ target, locale, copy }: { target: string; locale: string; copy: ProjectFormCopy }) {
  const kind = target.split(":")[0] as RequestKind;
  const intents = intentsByKind[kind];
  const [r, setR] = useState<ProjectRequest>({ ...empty, intent: intents[0] });
  const [errors, setErrors] = useState<ProjectErrors>({});
  const [server, setServer] = useState<"rate" | "crm" | null>(null);
  const [done, setDone] = useState(false);
  const [pending, start] = useTransition();
  const honeypot = useRef<HTMLInputElement>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const set = <K extends keyof ProjectRequest>(k: K, v: ProjectRequest[K]) => setR((p) => ({ ...p, [k]: v }));

  const focusFirst = (e: ProjectErrors) => {
    const first = order.find((k) => e[k]);
    if (first) formRef.current?.querySelector<HTMLElement>(`#pr-${first}, [name="pr-${first}"]`)?.focus();
  };

  const submit = () => {
    const e = validateProjectRequest(r, kind);
    setErrors(e);
    setServer(null);
    if (Object.keys(e).length) return focusFirst(e);
    start(async () => {
      const res = await submitRequest(target, r, honeypot.current?.value ?? "", locale);
      if (res.status === "ok") return setDone(true);
      setErrors(res.errors);
      setServer(res.server ?? null);
      focusFirst(res.errors);
    });
  };

  if (done)
    return (
      <div className="card flex items-start gap-4 p-6 md:p-8" role="status">
        <CircleCheck aria-hidden size={28} className="shrink-0 text-link" />
        <p className="h4">{copy.ok}</p>
      </div>
    );

  const err = (k: keyof ProjectRequest) =>
    errors[k] ? (
      <p id={`pr-${k}-err`} className="field-error">
        <CircleExclamationPoint aria-hidden size={16} className="mt-0.5 shrink-0" />
        {copy.errors[errors[k] as string]}
      </p>
    ) : null;
  const a11y = (k: keyof ProjectRequest, extra?: string) => ({
    "aria-invalid": errors[k] ? true : undefined,
    "aria-describedby": [errors[k] ? `pr-${k}-err` : "", extra ?? ""].filter(Boolean).join(" ") || undefined,
  });

  return (
    <form
      ref={formRef}
      noValidate
      className="card grid gap-6 p-5 md:p-8"
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>
      <fieldset className="field" {...a11y("intent")}>
        <legend>{copy.intent}</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {intents.map((k) => (
            <label key={k} className="radio-card">
              <input type="radio" name="pr-intent" value={k} checked={r.intent === k} onChange={() => set("intent", k)} />
              {copy.intents[k]}
            </label>
          ))}
        </div>
        {err("intent")}
      </fieldset>
      <div className="grid gap-6 md:grid-cols-2">
        <div className="field">
          <label htmlFor="pr-name">{copy.name}</label>
          <input id="pr-name" className="input" autoComplete="name" required value={r.name} onChange={(e) => set("name", e.target.value)} {...a11y("name")} />
          {err("name")}
        </div>
        <div className="field">
          <label htmlFor="pr-organization">{copy.organization}</label>
          <input id="pr-organization" className="input" autoComplete="organization" value={r.organization} onChange={(e) => set("organization", e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="pr-email">{copy.email}</label>
          <input id="pr-email" type="email" className="input" autoComplete="email" required value={r.email} onChange={(e) => set("email", e.target.value)} {...a11y("email")} />
          {err("email")}
        </div>
        <div className="field">
          <label htmlFor="pr-phone">{copy.phone}</label>
          <input id="pr-phone" type="tel" className="input" autoComplete="tel" value={r.phone} onChange={(e) => set("phone", e.target.value)} {...a11y("phone")} />
          {err("phone")}
        </div>
      </div>
      <div className="field">
        <label htmlFor="pr-message">{copy.message}</label>
        <textarea id="pr-message" className="input min-h-32" required value={r.message} onChange={(e) => set("message", e.target.value)} {...a11y("message", "pr-message-hint")} />
        <p id="pr-message-hint" className="text-sm text-muted">
          {copy.messageHint}
        </p>
        {err("message")}
      </div>
      <div>
        <label className="check" htmlFor="pr-consent">
          <input id="pr-consent" type="checkbox" checked={r.consent} onChange={(e) => set("consent", e.target.checked)} {...a11y("consent")} />
          <span>
            {copy.consent}{" "}
            <Link href="/privacy" className="font-semibold text-link underline underline-offset-4">
              {copy.privacy}
            </Link>
          </span>
        </label>
        {err("consent")}
      </div>
      {server ? (
        <p role="alert" className="field-error">
          <CircleExclamationPoint aria-hidden size={16} className="mt-0.5 shrink-0" />
          {copy.errors[server]}
        </p>
      ) : null}
      <div>
        <button type="submit" className="btn btn-primary" disabled={pending} aria-busy={pending || undefined}>
          {pending ? copy.sending : copy.submit}
        </button>
      </div>
    </form>
  );
}
