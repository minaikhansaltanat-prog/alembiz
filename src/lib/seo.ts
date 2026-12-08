import { htmlLang, locales } from "@/i18n/routing";

// hreflang map for one path (TZ 8: hreflang + canonical on every page).
export function alternates(locale: string, path = "") {
  const languages: Record<string, string> = {};
  for (const l of locales) languages[htmlLang[l]] = `/${l}${path}`;
  languages["x-default"] = `/ru${path}`;
  return { canonical: `/${locale}${path}`, languages };
}
