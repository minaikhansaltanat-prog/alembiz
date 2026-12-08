// Full membership application (content plan 9, TZ 5.5). Shared by the client form (step checks) and the server action.
import { bricsInvited, bricsMembers, bricsPartners } from "@/data/brics";
import { flagships } from "@/data/projects";
import { communities, countries, countryByA2, kzRegions, membershipTiers, toE164 } from "@/data/geo";
import { locales } from "@/i18n/routing";
import { isBin, isIin } from "@/lib/validation/iin";

export const applicantTypes = ["person", "ie", "legal", "org", "gov"] as const;
export type ApplicantType = (typeof applicantTypes)[number];

export type Application = {
  type: ApplicantType | "";
  fullName: string;
  position: string;
  company: string;
  idNumber: string;
  regNumber: string;
  country: string;
  region: string;
  city: string;
  phoneCountry: string;
  phone: string;
  messenger: string;
  email: string;
  language: string;
  communities: string[];
  cluster: string;
  directions: string[];
  offer: string;
  seek: string;
  projects: string[];
  bricsCountries: string[];
  tier: string;
  referrer: string;
  consentPd: boolean;
  consentCatalog: boolean;
  consentNews: boolean;
};

export type Field = keyof Application;
export type Errors = Partial<Record<Field, string>>; // value = error code, the client maps it to a message

export const emptyApplication: Application = {
  type: "",
  fullName: "",
  position: "",
  company: "",
  idNumber: "",
  regNumber: "",
  country: "KZ",
  region: "",
  city: "",
  phoneCountry: "KZ",
  phone: "",
  messenger: "",
  email: "",
  language: "ru",
  communities: [],
  cluster: "",
  directions: [],
  offer: "",
  seek: "",
  projects: [],
  bricsCountries: [],
  tier: "",
  referrer: "",
  consentPd: false,
  consentCatalog: false,
  consentNews: false,
};

// Fields checked on each of the 5 steps.
export const steps: Field[][] = [
  ["type", "fullName", "position", "company", "idNumber", "regNumber"],
  ["country", "region", "city"],
  ["phone", "messenger", "email", "language"],
  ["communities", "cluster", "directions", "offer", "seek", "projects", "bricsCountries", "tier", "referrer"],
  ["consentPd", "consentCatalog", "consentNews"],
];

const bricsNums: readonly string[] = [...bricsMembers, ...bricsInvited, ...bricsPartners];
export const bricsCountryCodes = countries.filter((c) => bricsNums.includes(c.num)).map((c) => c.a2);
export const projectKeys = flagships.map((f) => f.key) as string[];
export const needsBin = (type: string) => type === "legal" || type === "org" || type === "gov";
export const isCompany = (type: string) => type !== "person" && type !== "";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const LIMITS: Partial<Record<Field, number>> = { fullName: 160, position: 120, company: 200, regNumber: 40, city: 80, messenger: 80, email: 160, offer: 1500, seek: 1500, referrer: 160 };

export function validateField(field: Field, a: Application): string | null {
  const v = a[field];
  const max = LIMITS[field];
  if (typeof v === "string" && max && v.length > max) return "tooLong";
  switch (field) {
    case "type":
      return (applicantTypes as readonly string[]).includes(a.type) ? null : "required";
    case "fullName":
      return a.fullName.trim().length >= 3 ? null : "required";
    case "company":
      return isCompany(a.type) && a.type !== "ie" && a.company.trim().length < 2 ? "required" : null;
    case "idNumber": {
      if (a.country !== "KZ") return null;
      const id = a.idNumber.replace(/\s/g, "");
      if (!id) return "required";
      if (!/^\d{12}$/.test(id)) return "format";
      return (needsBin(a.type) ? isBin(id) : isIin(id)) ? null : "checksum";
    }
    case "country":
      return countryByA2(a.country) ? null : "required";
    case "region":
      if (a.country !== "KZ") return null;
      return kzRegions.some((r) => r.code === a.region) ? null : "required";
    case "city":
      return a.city.trim().length >= 2 ? null : "required";
    case "phone":
      if (!a.phone.trim()) return "required";
      return toE164(a.phoneCountry, a.phone) ? null : "format";
    case "email":
      return EMAIL.test(a.email.trim()) ? null : a.email.trim() ? "format" : "required";
    case "language":
      return (locales as readonly string[]).includes(a.language) ? null : "required";
    case "communities":
      if (!a.communities.length) return "required";
      return a.communities.every((c) => (communities as readonly string[]).includes(c)) ? null : "format";
    case "cluster":
      return /^[1-5]$/.test(a.cluster) ? null : "required";
    case "directions":
      if (a.directions.length > 3) return "max3";
      return a.directions.every((d) => /^\d+$/.test(d) && +d >= 1 && +d <= 38) ? null : "format";
    case "projects":
      return a.projects.every((p) => projectKeys.includes(p)) ? null : "format";
    case "bricsCountries":
      return a.bricsCountries.every((c) => bricsCountryCodes.includes(c)) ? null : "format";
    case "tier":
      return (membershipTiers as readonly string[]).includes(a.tier) ? null : "required";
    case "consentPd":
      return a.consentPd ? null : "required";
    default:
      return null;
  }
}

export function validate(a: Application, fields: Field[] = Object.keys(emptyApplication) as Field[]): Errors {
  const errors: Errors = {};
  for (const f of fields) {
    const e = validateField(f, a);
    if (e) errors[f] = e;
  }
  return errors;
}

/** Coerce untrusted input (server action argument) into the Application shape. */
export function sanitize(input: unknown): Application {
  const src = (typeof input === "object" && input !== null ? input : {}) as Record<string, unknown>;
  const out = { ...emptyApplication } as Record<string, unknown>;
  for (const [key, empty] of Object.entries(emptyApplication)) {
    const v = src[key];
    if (Array.isArray(empty)) out[key] = Array.isArray(v) ? v.filter((x): x is string => typeof x === "string").slice(0, 40) : [];
    else if (typeof empty === "boolean") out[key] = v === true;
    else out[key] = typeof v === "string" ? v.trim().slice(0, 2000) : "";
  }
  return out as Application;
}
