"use client";

import { Check, CircleExclamationPoint, Save } from "lucide-react";
import { useEffect, useRef, useState, useTransition } from "react";
import { Link } from "@/i18n/navigation";
import { countryByA2, formatNational } from "@/data/geo";
import { submitApplication } from "@/lib/actions/application";
import {
  applicantTypes,
  emptyApplication,
  isCompany,
  needsBin,
  steps,
  validate,
  type Application,
  type Errors,
  type Field,
} from "@/lib/membership/application";

type Option = { value: string; label: string };

export type ApplyCopy = {
  stepLabel: string; // "Шаг {n} из {total}"
  steps: string[];
  next: string;
  back: string;
  submit: string;
  sending: string;
  draftSaved: string;
  draftClear: string;
  draftNote: string;
  optional: string;
  select: string;
  fields: Record<string, { label: string; hint?: string; placeholder?: string }>;
  types: Record<string, string>;
  consents: { pd: string; pdLink: string; catalog: string; news: string };
  summaryTitle: string;
  errors: Record<string, string> & { fields: Record<string, Record<string, string>> };
  server: { rate: string; crm: string };
  success: { eyebrow: string; title: string; text: string; steps: string[]; home: string };
};

type Props = {
  locale: string;
  copy: ApplyCopy;
  options: {
    countries: (Option & { dial: string; mask?: string })[];
    regions: Option[];
    languages: Option[];
    communities: Option[];
    clusters: Option[];
    directions: (Option & { cluster: string })[];
    projects: Option[];
    bricsCountries: Option[];
    tiers: Option[];
  };
  initialTier?: string;
};

const STORAGE_KEY = "alembiz-apply-v1";
// The IIN/BIN is personal data: it is never written to the device, only sent with the application.
const NOT_SAVED: Field[] = ["idNumber"];

function FieldError({ id, text }: { id: string; text?: string }) {
  if (!text) return null;
  return (
    <p id={id} className="field-error">
      <CircleExclamationPoint aria-hidden size={16} className="mt-0.5 shrink-0" />
      {text}
    </p>
  );
}

export function ApplicationForm({ locale, copy, options, initialTier }: Props) {
  const [a, setA] = useState<Application>({ ...emptyApplication, language: locale, tier: initialTier ?? "" });
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Errors>({});
  const [server, setServer] = useState<"rate" | "crm" | null>(null);
  const [done, setDone] = useState(false);
  const [restored, setRestored] = useState(false);
  const [pending, start] = useTransition();
  const formRef = useRef<HTMLFormElement>(null);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const honeypot = useRef<HTMLInputElement>(null);
  const moved = useRef(false);

  // Restore the draft once, after hydration, so server and client render the same first frame.
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const { data, step: s } = JSON.parse(saved) as { data: Partial<Application>; step: number };
        setA((prev) => ({ ...prev, ...data, idNumber: "" }));
        setStep(Math.min(Math.max(0, s | 0), steps.length - 1));
        setRestored(true);
      }
    } catch {
      /* corrupt draft: start clean */
    }
  }, []);

  useEffect(() => {
    if (done) return;
    const data = { ...a } as Partial<Application>;
    for (const f of NOT_SAVED) delete data[f];
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ data, step }));
    } catch {
      /* storage full or blocked: autosave is a convenience only */
    }
  }, [a, step, done]);

  // Focus the step heading when the step changes (not on first render), so screen readers announce it.
  useEffect(() => {
    if (moved.current) headingRef.current?.focus();
  }, [step]);

  const set = <K extends Field>(key: K, value: Application[K]) => {
    setA((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };
  const toggle = (key: "communities" | "directions" | "projects" | "bricsCountries", value: string) => {
    const list = a[key];
    set(key, list.includes(value) ? list.filter((x) => x !== value) : [...list, value]);
  };

  const message = (field: Field, code?: string) => (code ? (copy.errors.fields[field]?.[code] ?? copy.errors[code] ?? copy.errors.required) : undefined);

  const focusFirstError = () =>
    requestAnimationFrame(() => {
      const el = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      // a fieldset (radio group, chips) is not focusable: focus its first control instead
      (el?.tagName === "FIELDSET" ? el.querySelector<HTMLElement>("input") : el)?.focus();
    });

  const goNext = () => {
    const errs = validate(a, steps[step]);
    setErrors(errs);
    if (Object.keys(errs).length) return focusFirstError();
    moved.current = true;
    setStep((s) => s + 1);
  };
  const goBack = () => {
    moved.current = true;
    setErrors({});
    setStep((s) => s - 1);
  };

  const submit = () => {
    const errs = validate(a);
    if (Object.keys(errs).length) {
      setErrors(errs);
      const first = steps.findIndex((fields) => fields.some((f) => errs[f]));
      if (first !== step) {
        moved.current = true;
        setStep(first);
      }
      return focusFirstError();
    }
    setServer(null);
    start(async () => {
      const res = await submitApplication(a, honeypot.current?.value ?? "", "membership-apply");
      if (res.status === "ok") {
        localStorage.removeItem(STORAGE_KEY);
        setDone(true);
        requestAnimationFrame(() => headingRef.current?.focus());
        return;
      }
      setErrors(res.errors);
      setServer(res.server ?? null);
      if (Object.keys(res.errors).length) focusFirstError();
    });
  };

  const clearDraft = () => {
    localStorage.removeItem(STORAGE_KEY);
    setA({ ...emptyApplication, language: locale });
    setErrors({});
    setRestored(false);
    moved.current = true;
    setStep(0);
  };

  if (done) {
    return (
      <div className="cert on-dark grain rounded-[26px] p-7 md:p-10" role="status">
        <p className="eyebrow">{copy.success.eyebrow}</p>
        <h2 ref={headingRef} tabIndex={-1} className="h2 mt-4 outline-none">
          {copy.success.title}
        </h2>
        <p className="lead mt-4">{copy.success.text}</p>
        <ol className="mt-7 grid list-none gap-3 p-0">
          {copy.success.steps.map((s, i) => (
            <li key={s} className="flex gap-3 text-base">
              <span className="step__n !h-8 !w-8 shrink-0 !text-sm">{i + 1}</span>
              <span className="pt-1">{s}</span>
            </li>
          ))}
        </ol>
        <Link href="/" className="btn btn-gold mt-9">
          {copy.success.home}
        </Link>
      </div>
    );
  }

  const f = copy.fields;
  const country = countryByA2(a.phoneCountry);
  const field = (name: Field) => ({
    id: `ap-${name}`,
    "aria-invalid": errors[name] ? true : undefined,
    "aria-describedby": [errors[name] ? `ap-${name}-err` : "", f[name]?.hint ? `ap-${name}-hint` : ""].filter(Boolean).join(" ") || undefined,
  });
  const Hint = ({ name }: { name: Field }) =>
    f[name]?.hint ? (
      <p id={`ap-${name}-hint`} className="text-sm text-muted">
        {f[name].hint}
      </p>
    ) : null;
  const Label = ({ name, optional }: { name: Field; optional?: boolean }) => (
    <label htmlFor={`ap-${name}`}>
      {f[name].label}
      {optional ? <span className="font-normal text-muted"> · {copy.optional}</span> : null}
    </label>
  );
  const Err = ({ name }: { name: Field }) => <FieldError id={`ap-${name}-err`} text={message(name, errors[name])} />;

  const text = (name: Field, opts: { optional?: boolean; type?: string; auto?: string; inputMode?: "numeric" | "email" | "text"; area?: boolean } = {}) => (
    <div className="field">
      <Label name={name} optional={opts.optional} />
      <Hint name={name} />
      {opts.area ? (
        <textarea
          {...field(name)}
          className="input min-h-28"
          value={a[name] as string}
          placeholder={f[name].placeholder}
          onChange={(e) => set(name, e.target.value as never)}
        />
      ) : (
        <input
          {...field(name)}
          className="input"
          type={opts.type ?? "text"}
          inputMode={opts.inputMode}
          autoComplete={opts.auto ?? "off"}
          value={a[name] as string}
          placeholder={f[name].placeholder}
          onChange={(e) => set(name, e.target.value as never)}
        />
      )}
      <Err name={name} />
    </div>
  );

  const select = (name: Field, list: Option[], opts: { optional?: boolean; auto?: string } = {}) => (
    <div className="field">
      <Label name={name} optional={opts.optional} />
      <Hint name={name} />
      <select {...field(name)} className="input" autoComplete={opts.auto ?? "off"} value={a[name] as string} onChange={(e) => set(name, e.target.value as never)}>
        <option value="">{copy.select}</option>
        {list.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      <Err name={name} />
    </div>
  );

  const chips = (name: "communities" | "directions" | "projects" | "bricsCountries", list: Option[], opts: { optional?: boolean; max?: number } = {}) => (
    <fieldset className="field" aria-invalid={errors[name] ? true : undefined} aria-describedby={errors[name] ? `ap-${name}-err` : undefined}>
      <legend>
        {f[name].label}
        {opts.optional ? <span className="font-normal text-muted"> · {copy.optional}</span> : null}
      </legend>
      <Hint name={name} />
      <div className="flex flex-wrap gap-2">
        {list.map((o) => {
          const on = a[name].includes(o.value);
          const blocked = !on && opts.max !== undefined && a[name].length >= opts.max;
          return (
            <label key={o.value} className="chip chip-check" data-disabled={blocked || undefined}>
              <input type="checkbox" className="sr-only" checked={on} disabled={blocked} onChange={() => toggle(name, o.value)} />
              {on ? <Check aria-hidden size={16} strokeWidth={2.6} /> : null}
              {o.label}
            </label>
          );
        })}
      </div>
      <Err name={name} />
    </fieldset>
  );

  const kz = a.country === "KZ";
  const total = steps.length;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (step < total - 1) goNext();
        else submit();
      }}
      className="card p-5 md:p-9"
    >
      <div className="hp" aria-hidden="true">
        <label>
          Website
          <input ref={honeypot} type="text" name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div>
        <p className="font-heading text-sm font-semibold text-gold-ink">
          {copy.stepLabel.replace("{n}", String(step + 1)).replace("{total}", String(total))}
        </p>
        <div className="progress mt-3" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={step + 1} aria-label={copy.stepLabel.replace("{n}", String(step + 1)).replace("{total}", String(total))}>
          <span style={{ width: `${((step + 1) / total) * 100}%` }} />
        </div>
        <ol className="stepper mt-4" aria-hidden>
          {copy.steps.map((s, i) => (
            <li key={s} data-state={i < step ? "done" : i === step ? "current" : "next"}>
              {s}
            </li>
          ))}
        </ol>
      </div>

      <h2 ref={headingRef} tabIndex={-1} className="h3 mt-8 outline-none">
        {copy.steps[step]}
      </h2>
      {restored && step === 0 ? (
        <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted" role="status">
          <Save aria-hidden size={16} /> {copy.draftSaved}
          <button type="button" className="font-semibold text-link underline underline-offset-4" onClick={clearDraft}>
            {copy.draftClear}
          </button>
        </p>
      ) : null}

      <div className="mt-7 grid gap-6">
        {step === 0 && (
          <>
            <fieldset className="field" aria-invalid={errors.type ? true : undefined} aria-describedby={errors.type ? "ap-type-err" : undefined}>
              <legend>{f.type.label}</legend>
              <div className="grid gap-2 sm:grid-cols-2">
                {applicantTypes.map((t) => (
                  <label key={t} className="radio-card">
                    <input type="radio" name="type" value={t} checked={a.type === t} onChange={() => set("type", t)} />
                    <span>{copy.types[t]}</span>
                  </label>
                ))}
              </div>
              <Err name="type" />
            </fieldset>
            {text("fullName", { auto: "name" })}
            <div className="grid gap-6 md:grid-cols-2">
              {text("position", { optional: true, auto: "organization-title" })}
              {text("company", { optional: !isCompany(a.type) || a.type === "ie", auto: "organization" })}
            </div>
            {kz ? (
              <div className="field">
                <label htmlFor="ap-idNumber">{needsBin(a.type) ? f.bin.label : f.iin.label}</label>
                <p id="ap-idNumber-hint" className="text-sm text-muted">
                  {f.idNumber.hint}
                </p>
                <input
                  {...field("idNumber")}
                  aria-describedby={[errors.idNumber ? "ap-idNumber-err" : "", "ap-idNumber-hint"].filter(Boolean).join(" ")}
                  className="input font-heading tracking-[0.12em]"
                  inputMode="numeric"
                  autoComplete="off"
                  maxLength={12}
                  value={a.idNumber}
                  placeholder="000000000000"
                  onChange={(e) => set("idNumber", e.target.value.replace(/\D/g, "").slice(0, 12))}
                />
                <Err name="idNumber" />
              </div>
            ) : (
              text("regNumber", { optional: true })
            )}
          </>
        )}

        {step === 1 && (
          <>
            {select("country", options.countries, { auto: "country" })}
            {kz && select("region", options.regions)}
            {text("city", { auto: "address-level2" })}
          </>
        )}

        {step === 2 && (
          <>
            <div className="field">
              <label htmlFor="ap-phone">{f.phone.label}</label>
              <div className="flex gap-2">
                <select
                  aria-label={f.phoneCountry.label}
                  className="input !w-auto shrink-0"
                  value={a.phoneCountry}
                  onChange={(e) => {
                    set("phoneCountry", e.target.value);
                    set("phone", "");
                  }}
                >
                  {options.countries.map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.value} +{c.dial}
                    </option>
                  ))}
                </select>
                <input
                  {...field("phone")}
                  className="input min-w-0"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel-national"
                  value={formatNational(a.phone.replace(/\D/g, ""), country?.mask)}
                  placeholder={country?.mask ? country.mask.replace(/#/g, "0") : "000 000 000"}
                  onChange={(e) => set("phone", e.target.value.replace(/\D/g, "").slice(0, country?.len[1] ?? 12))}
                />
              </div>
              <Err name="phone" />
            </div>
            {text("messenger", { optional: true })}
            {text("email", { type: "email", auto: "email", inputMode: "email" })}
            {select("language", options.languages)}
          </>
        )}

        {step === 3 && (
          <>
            {chips("communities", options.communities)}
            {select("cluster", options.clusters)}
            {a.cluster
              ? chips(
                  "directions",
                  options.directions.filter((d) => d.cluster === a.cluster),
                  { optional: true, max: 3 },
                )
              : null}
            {text("offer", { optional: true, area: true })}
            {text("seek", { optional: true, area: true })}
            {chips("projects", options.projects, { optional: true })}
            {chips("bricsCountries", options.bricsCountries, { optional: true })}
            {select("tier", options.tiers)}
            {text("referrer", { optional: true })}
          </>
        )}

        {step === 4 && (
          <>
            <div className="rounded-2xl border border-rule p-5">
              <h3 className="h4">{copy.summaryTitle}</h3>
              <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-[auto_1fr]">
                {(
                  [
                    ["type", copy.types[a.type] ?? ""],
                    ["fullName", a.fullName],
                    ["company", a.company],
                    ["country", options.countries.find((c) => c.value === a.country)?.label ?? ""],
                    ["city", a.city],
                    ["phone", a.phone ? `+${country?.dial ?? ""} ${formatNational(a.phone, country?.mask)}` : ""],
                    ["email", a.email],
                    ["cluster", options.clusters.find((c) => c.value === a.cluster)?.label ?? ""],
                    ["tier", options.tiers.find((c) => c.value === a.tier)?.label ?? ""],
                  ] as [Field, string][]
                )
                  .filter(([, v]) => v)
                  .map(([k, v]) => (
                    <div key={k} className="contents">
                      <dt className="text-muted">{f[k].label}</dt>
                      <dd className="font-medium [overflow-wrap:anywhere]">{v}</dd>
                    </div>
                  ))}
              </dl>
            </div>
            <div className="field">
              <label className="check" htmlFor="ap-consentPd">
                <input id="ap-consentPd" type="checkbox" checked={a.consentPd} onChange={(e) => set("consentPd", e.target.checked)} aria-invalid={errors.consentPd ? true : undefined} aria-describedby={errors.consentPd ? "ap-consentPd-err" : undefined} />
                <span>
                  {copy.consents.pd}{" "}
                  <Link href="/privacy" className="font-semibold text-link underline underline-offset-4">
                    {copy.consents.pdLink}
                  </Link>
                </span>
              </label>
              <Err name="consentPd" />
            </div>
            <label className="check" htmlFor="ap-consentCatalog">
              <input id="ap-consentCatalog" type="checkbox" checked={a.consentCatalog} onChange={(e) => set("consentCatalog", e.target.checked)} />
              <span>{copy.consents.catalog}</span>
            </label>
            <label className="check" htmlFor="ap-consentNews">
              <input id="ap-consentNews" type="checkbox" checked={a.consentNews} onChange={(e) => set("consentNews", e.target.checked)} />
              <span>{copy.consents.news}</span>
            </label>
          </>
        )}
      </div>

      {server ? (
        <p role="alert" className="field-error mt-6">
          <CircleExclamationPoint aria-hidden size={16} className="mt-0.5 shrink-0" />
          {copy.server[server]}
        </p>
      ) : null}

      <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-6">
        {step > 0 ? (
          <button type="button" className="btn btn-outline" onClick={goBack}>
            {copy.back}
          </button>
        ) : (
          <span className="text-sm text-muted">{copy.draftNote}</span>
        )}
        <button type="submit" className={`btn ${step === total - 1 ? "btn-gold" : "btn-primary"}`} disabled={pending} aria-disabled={pending}>
          {step === total - 1 ? (pending ? copy.sending : copy.submit) : copy.next}
        </button>
      </div>
    </form>
  );
}
