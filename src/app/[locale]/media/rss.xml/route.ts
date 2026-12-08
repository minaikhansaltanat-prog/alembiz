import { htmlLang, locales, type Locale } from "@/i18n/routing";
import { siteUrl } from "@/lib/site";

// TZ 5.9: RSS of club news. TODO(client): items come from the CMS news collection (step 6); the feed is valid but empty until then.
export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

export async function GET(_req: Request, { params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const l = (locales as readonly string[]).includes(locale) ? (locale as Locale) : "ru";
  // Messages are read directly: next-intl request APIs are not available in route handlers.
  const fallback = (await import("../../../../../messages/ru.json")).default.mediaPage.rss;
  const own = await import(`../../../../../messages/${l}.json`).then((m) => m.default?.mediaPage?.rss).catch(() => undefined);
  const copy = { ...fallback, ...own } as { title: string; description: string };
  const t = (k: "title" | "description") => copy[k];
  const link = `${siteUrl}/${l}/media`;
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
<title>${esc(t("title"))}</title>
<link>${link}</link>
<description>${esc(t("description"))}</description>
<language>${htmlLang[l]}</language>
<atom:link href="${siteUrl}/${l}/media/rss.xml" rel="self" type="application/rss+xml"/>
</channel>
</rss>
`;
  return new Response(xml, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
