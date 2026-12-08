import type { Locale } from "./routing";

type Json = { [key: string]: Json | string | number | boolean | null | Json[] };

const isObject = (v: unknown): v is Json => typeof v === "object" && v !== null && !Array.isArray(v);

function merge(base: Json, over: Json): Json {
  const out: Json = { ...base };
  for (const [key, value] of Object.entries(over)) {
    const current = out[key];
    out[key] = isObject(current) && isObject(value) ? merge(current, value) : value;
  }
  return out;
}

async function load(locale: string): Promise<Json> {
  try {
    return (await import(`../../messages/${locale}.json`)).default as Json;
  } catch {
    return {};
  }
}

// TZ 5.2 fallback chain: locale -> en -> ru ("translation in progress" notice is shown for unfinished locales)
export async function loadMessages(locale: Locale) {
  const ru = await load("ru");
  if (locale === "ru") return ru;
  const en = await load("en");
  const own = locale === "en" ? {} : await load(locale);
  return merge(merge(ru, en), own);
}
