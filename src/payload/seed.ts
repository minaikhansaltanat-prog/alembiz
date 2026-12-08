// Seeds the CMS from the static data the site uses today (src/data + messages), so nothing is typed twice.
// Run once the database is up:  npx payload run src/payload/seed.ts   (Node 22 LTS; Payload's CLI fails on Node 26)
// Demo members are NOT seeded: the catalog starts empty and fills with real, consented profiles (content rule 5).
import { getPayload } from "payload";
import config from "@payload-config";
import { bricsInvited, bricsMembers, bricsPartners } from "@/data/brics";
import { clusters } from "@/data/clusters";
import { countries, kzRegions } from "@/data/geo";
import { projectDirections, projects } from "@/data/projects";
import en from "../../messages/en.json";
import kk from "../../messages/kk.json";
import ru from "../../messages/ru.json";

type Msg = typeof ru;
const messages: Record<"ru" | "kk" | "en", Msg> = { ru, kk: kk as unknown as Msg, en: en as unknown as Msg };
const locales = ["ru", "kk", "en"] as const;
const pick = (fn: (m: Msg) => unknown) => Object.fromEntries(locales.map((l) => [l, fn(messages[l])])) as Record<(typeof locales)[number], string>;

// BRICS status as shown on the BRICS page (src/data/brics.ts). TODO(client): add status dates and official sources before publishing.
const has = (list: readonly string[], num: string) => list.includes(num);

async function upsert(payload: Awaited<ReturnType<typeof getPayload>>, collection: string, where: Record<string, unknown>, byLocale: Record<string, Record<string, unknown>>) {
  const found = await payload.find({ collection: collection as never, where: where as never, limit: 1 });
  let id = found.docs[0]?.id;
  for (const [i, l] of locales.entries()) {
    const data = byLocale[l] ?? byLocale.ru;
    if (!id && i === 0) id = (await payload.create({ collection: collection as never, data: data as never, locale: l })).id;
    else if (id) await payload.update({ collection: collection as never, id, data: data as never, locale: l });
  }
  return id;
}

async function seed() {
  const payload = await getPayload({ config });

  const clusterIds = new Map<number, string | number>();
  for (const c of clusters) {
    const names = pick((m) => (m.taxonomy.clusters as Record<string, string>)[c.id]);
    clusterIds.set(c.id, (await upsert(payload, "clusters", { code: { equals: c.id } }, Object.fromEntries(locales.map((l) => [l, { code: c.id, name: names[l], color: c.color }]))))!);
  }
  const directionIds = new Map<number, string | number>();
  for (const c of clusters)
    for (let n = c.from; n <= c.to; n++) {
      const names = pick((m) => (m.taxonomy.directions as Record<string, string>)[n]);
      directionIds.set(n, (await upsert(payload, "directions", { code: { equals: n } }, Object.fromEntries(locales.map((l) => [l, { code: n, name: names[l], cluster: clusterIds.get(c.id) }]))))!);
    }
  for (const r of kzRegions) {
    const names = pick((m) => (m.geo.regions as Record<string, string>)[r.code]);
    await upsert(payload, "regions", { code: { equals: r.code } }, Object.fromEntries(locales.map((l) => [l, { code: r.code, name: names[l], kind: r.kind, point: [r.lon, r.lat] }])));
  }
  for (const c of countries) {
    const bricsStatus = has(bricsMembers, c.num) ? "member" : has(bricsPartners, c.num) ? "partner" : has(bricsInvited, c.num) ? "invited" : "none";
    await upsert(payload, "countries", { iso: { equals: c.a2 } }, { ru: { iso: c.a2, bricsStatus } });
  }
  for (const p of projects) {
    const item = (m: Msg) => (m.projects.items as Record<string, { name: string; text: string; cta: string }>)[p.key];
    const page = (m: Msg) => (m.projects.pages as Record<string, unknown>)[p.key];
    const byLocale = Object.fromEntries(
      locales.map((l) => [
        l,
        {
          slug: p.slug,
          key: p.key,
          name: item(messages[l]).name,
          summary: item(messages[l]).text,
          primaryCta: item(messages[l]).cta,
          group: p.group,
          status: p.status,
          flagship: Boolean(p.flagship),
          sourceDocs: p.docs,
          clusters: [clusterIds.get(p.cluster)],
          directions: (projectDirections[p.key] ?? []).map((n) => directionIds.get(n)),
          blocks: page(messages[l]) ?? null,
          medicalDisclaimer: p.group === "health",
          _status: "draft",
        },
      ]),
    );
    await upsert(payload, "projects", { slug: { equals: p.slug } }, byLocale);
  }
  payload.logger.info("Seed finished: taxonomy, regions, countries and projects (as drafts).");
  process.exit(0);
}

void seed();
