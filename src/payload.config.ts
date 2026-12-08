import { postgresAdapter } from "@payloadcms/db-postgres";
import { lexicalEditor } from "@payloadcms/richtext-lexical";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { buildConfig, type CollectionAfterChangeHook, type CollectionAfterDeleteHook, type CollectionConfig } from "payload";
import { collections } from "./payload/collections";

const dirname = path.dirname(fileURLToPath(import.meta.url));

// TZ 3: audit log of staff actions, kept at least one year (enforce retention in the database backup policy).
const logChange: CollectionAfterChangeHook = async ({ collection, doc, operation, req }) => {
  if (collection.slug === "audit-log") return doc;
  await req.payload.create({
    collection: "audit-log",
    overrideAccess: true,
    req,
    data: { summary: `${operation} ${collection.slug}/${doc.id}`, collection: collection.slug, docId: String(doc.id), operation, user: req.user?.id },
  });
  return doc;
};
const logDelete: CollectionAfterDeleteHook = async ({ collection, id, req }) => {
  if (collection.slug === "audit-log") return;
  await req.payload.create({
    collection: "audit-log",
    overrideAccess: true,
    req,
    data: { summary: `delete ${collection.slug}/${id}`, collection: collection.slug, docId: String(id), operation: "delete", user: req.user?.id },
  });
};
const withAudit = (c: CollectionConfig): CollectionConfig => ({
  ...c,
  hooks: { ...c.hooks, afterChange: [...(c.hooks?.afterChange ?? []), logChange], afterDelete: [...(c.hooks?.afterDelete ?? []), logDelete] },
});

// No secrets in code: DATABASE_URL and PAYLOAD_SECRET come from the environment (see .env.example).
export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? "",
  admin: { user: "users", meta: { titleSuffix: " — ALEMBIZ CMS" } },
  collections: collections.map(withAudit),
  editor: lexicalEditor(),
  db: postgresAdapter({ pool: { connectionString: process.env.DATABASE_URL ?? "" } }),
  // TZ 5.1: field-level localization; ru is the default and the fallback for missing translations.
  localization: {
    locales: [
      { code: "ru", label: "Русский" },
      { code: "kk", label: "Қазақша" },
      { code: "en", label: "English" },
      { code: "zh", label: "中文" },
      { code: "hi", label: "हिन्दी" },
      { code: "pt-BR", label: "Português (Brasil)" },
      { code: "ar", label: "العربية", rtl: true },
      { code: "fa", label: "فارسی", rtl: true },
      { code: "am", label: "አማርኛ" },
      { code: "id", label: "Bahasa Indonesia" },
    ],
    defaultLocale: "ru",
    fallback: true,
  },
  typescript: { outputFile: path.resolve(dirname, "payload-types.ts") },
});
