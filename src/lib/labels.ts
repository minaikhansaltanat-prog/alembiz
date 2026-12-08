import { getTranslations } from "next-intl/server";
import { navSections } from "@/data/nav";
import { loose } from "@/lib/t";

const footerKey: Record<string, string> = {
  investors: "investors",
  contacts: "contacts",
  privacy: "privacy",
  terms: "terms",
  cookies: "cookies",
  "legal-status": "legalStatus",
};

// Page title for a placeholder route, taken from the menu / footer copy. null means the route does not exist.
export async function pageLabel(segments: string[]): Promise<string | null> {
  const t = loose(await getTranslations());
  const [section, sub] = segments;
  if (segments.length === 1) {
    if (section === "president") return t("nav.items.about.links.president");
    if (navSections.some((s) => s.key === section)) return t(`nav.items.${section}.label`);
    if (footerKey[section]) return t(`footer.links.${footerKey[section]}`);
    return null;
  }
  if (segments.length === 2) {
    const link = navSections.find((s) => s.key === section)?.links.find((l) => l.href === `/${section}/${sub}`);
    return link ? t(`nav.items.${section}.links.${link.key}`) : null;
  }
  return null;
}
