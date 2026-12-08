"use client";

import { CircleExclamationPoint, Check } from "lucide-react";
import { useActionState, useEffect, useRef } from "react";
import { Link } from "@/i18n/navigation";
import { submitLead, type LeadState } from "@/lib/actions/lead";

type Props = {
  locale: string;
  clusters: { value: string; label: string }[];
  labels: {
    name: string;
    namePlaceholder: string;
    phone: string;
    phonePlaceholder: string;
    cluster: string;
    clusterPlaceholder: string;
    consent: string;
    consentLink: string;
    submit: string;
    sending: string;
    success: string;
    errors: { name: string; phone: string; cluster: string; consent: string; server: string };
  };
};

const initial: LeadState = { status: "idle" };

function FieldError({ id, children }: { id: string; children: React.ReactNode }) {
  return (
    <p id={id} className="field-error">
      <CircleExclamationPoint aria-hidden size={16} className="mt-0.5 shrink-0" />
      {children}
    </p>
  );
}

export function LeadForm({ locale, clusters, labels }: Props) {
  const [state, action, pending] = useActionState(submitLead, initial);
  const formRef = useRef<HTMLFormElement>(null);
  const failed = state.status === "error" ? state.fields : {};
  const values = state.status === "error" ? state.values : { name: "", phone: "", cluster: "" };

  // Move focus to the first invalid field so keyboard and screen-reader users land on the problem.
  useEffect(() => {
    if (state.status === "error") formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
  }, [state]);

  if (state.status === "ok") {
    return (
      <p role="status" className="flex items-start gap-3 rounded-2xl bg-[#e0f3ea] p-5 text-base font-medium text-[#0f5a3a]">
        <Check aria-hidden size={22} strokeWidth={2.4} className="mt-0.5 shrink-0" />
        {labels.success}
      </p>
    );
  }

  return (
    <form ref={formRef} action={action} noValidate className="grid gap-5">
      <input type="hidden" name="locale" value={locale} />
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="field">
        <label htmlFor="lead-name">{labels.name}</label>
        <input
          id="lead-name"
          name="name"
          type="text"
          className="input"
          autoComplete="name"
          placeholder={labels.namePlaceholder}
          defaultValue={values.name}
          required
          aria-invalid={failed.name ? true : undefined}
          aria-describedby={failed.name ? "lead-name-err" : undefined}
        />
        {failed.name && <FieldError id="lead-name-err">{labels.errors.name}</FieldError>}
      </div>

      <div className="field">
        <label htmlFor="lead-phone">{labels.phone}</label>
        <input
          id="lead-phone"
          name="phone"
          type="tel"
          inputMode="tel"
          className="input"
          autoComplete="tel"
          placeholder={labels.phonePlaceholder}
          defaultValue={values.phone}
          required
          aria-invalid={failed.phone ? true : undefined}
          aria-describedby={failed.phone ? "lead-phone-err" : undefined}
        />
        {failed.phone && <FieldError id="lead-phone-err">{labels.errors.phone}</FieldError>}
      </div>

      <div className="field">
        <label htmlFor="lead-cluster">{labels.cluster}</label>
        <select
          id="lead-cluster"
          name="cluster"
          className="input"
          defaultValue={values.cluster}
          required
          aria-invalid={failed.cluster ? true : undefined}
          aria-describedby={failed.cluster ? "lead-cluster-err" : undefined}
        >
          <option value="" disabled>
            {labels.clusterPlaceholder}
          </option>
          {clusters.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </select>
        {failed.cluster && <FieldError id="lead-cluster-err">{labels.errors.cluster}</FieldError>}
      </div>

      <div className="field">
        <label className="check" htmlFor="lead-consent">
          <input
            id="lead-consent"
            name="consent"
            type="checkbox"
            aria-invalid={failed.consent ? true : undefined}
            aria-describedby={failed.consent ? "lead-consent-err" : undefined}
          />
          <span>
            {labels.consent}{" "}
            <Link href="/privacy" className="font-semibold text-link underline underline-offset-4">
              {labels.consentLink}
            </Link>
          </span>
        </label>
        {failed.consent && <FieldError id="lead-consent-err">{labels.errors.consent}</FieldError>}
      </div>

      {failed.server && (
        <p role="alert" className="field-error">
          <CircleExclamationPoint aria-hidden size={16} className="mt-0.5 shrink-0" />
          {labels.errors.server}
        </p>
      )}

      <button type="submit" className="btn btn-primary w-full" disabled={pending} aria-disabled={pending}>
        {pending ? labels.sending : labels.submit}
      </button>
    </form>
  );
}
