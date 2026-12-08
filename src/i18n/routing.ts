import { defineRouting } from "next-intl/routing";

// First-stage languages from TZ 5.2. ru is the default; ar and fa are RTL.
export const locales = ["ru", "kk", "en", "zh", "hi", "pt-BR", "ar", "fa", "am", "id"] as const;
export type Locale = (typeof locales)[number];

export const rtlLocales: readonly Locale[] = ["ar", "fa"];

// Each language is shown in its own script (TZ 7.5: language switcher).
export const localeNames: Record<Locale, string> = {
  ru: "Русский",
  kk: "Қазақша",
  en: "English",
  zh: "简体中文",
  hi: "हिन्दी",
  "pt-BR": "Português (Brasil)",
  ar: "العربية",
  fa: "فارسی",
  am: "አማርኛ",
  id: "Bahasa Indonesia",
};

// BCP 47 tags for <html lang> / hreflang where the URL segment is shorter.
export const htmlLang: Record<Locale, string> = {
  ru: "ru",
  kk: "kk",
  en: "en",
  zh: "zh-Hans",
  hi: "hi",
  "pt-BR": "pt-BR",
  ar: "ar",
  fa: "fa",
  am: "am",
  id: "id",
};

export const routing = defineRouting({
  locales,
  defaultLocale: "ru",
  localePrefix: "always",
  // TZ 5.2: language auto-detection is only a suggestion, never a forced redirect
  localeDetection: false,
});
