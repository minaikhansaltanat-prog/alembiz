import { getTranslations } from "next-intl/server";
import { clusters } from "@/data/clusters";
import { communities, countries, kzRegions, membershipTiers } from "@/data/geo";
import { flagships } from "@/data/projects";
import { htmlLang, localeNames, locales, type Locale } from "@/i18n/routing";
import { bricsCountryCodes } from "@/lib/membership/application";
import { loose } from "@/lib/t";

/** Country name in the page language (Intl, so no names in message files). */
export function countryNamer(locale: Locale) {
  const names = new Intl.DisplayNames([htmlLang[locale], "en"], { type: "region" });
  return (a2: string) => names.of(a2) ?? a2;
}

// Select and chip options shared by the application form and the member directory filters.
export async function formOptions(locale: Locale) {
  const t = loose(await getTranslations());
  const name = countryNamer(locale);
  const collator = new Intl.Collator(htmlLang[locale]);
  const countryList = countries
    .map((c) => ({ value: c.a2, label: name(c.a2), dial: c.dial, mask: c.mask }))
    .sort((a, b) => (a.value === "KZ" ? -1 : b.value === "KZ" ? 1 : collator.compare(a.label, b.label)));
  return {
    countries: countryList,
    regions: kzRegions.map((r) => ({ value: r.code, label: t(`geo.regions.${r.code}`) })),
    languages: locales.map((l) => ({ value: l, label: localeNames[l] })),
    communities: communities.map((c) => ({ value: c, label: t(`geo.communities.${c}`) })),
    clusters: clusters.map((c) => ({ value: String(c.id), label: t(`taxonomy.clusters.${c.id}`) })),
    directions: clusters.flatMap((c) =>
      Array.from({ length: c.to - c.from + 1 }, (_, i) => c.from + i).map((n) => ({ value: String(n), label: t(`taxonomy.directions.${n}`), cluster: String(c.id) })),
    ),
    projects: flagships.map((f) => ({ value: f.key, label: t(`home.ecosystem.flagships.${f.key}.name`) })),
    bricsCountries: bricsCountryCodes.map((a2) => ({ value: a2, label: name(a2) })).sort((a, b) => collator.compare(a.label, b.label)),
    tiers: membershipTiers.map((k) => ({ value: k, label: t(`geo.tiers.${k}`) })),
  };
}
