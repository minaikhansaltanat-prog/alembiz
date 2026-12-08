import type { CollectionConfig, Field } from "payload";
import { communities, membershipTiers } from "@/data/geo";
import { projectGroups } from "@/data/projects";
import { applicantTypes } from "@/lib/membership/application";
import {
  admins,
  anyone,
  catalog,
  editors,
  identifiers,
  membership,
  publicMembers,
  publishedOrStaff,
  roles,
  staff,
  superadminOnly,
  translators,
} from "./access";

// TZ 10 data model. Text that visitors read is localized per field (TZ 5.1); codes, slugs and numbers are not.
const options = (values: readonly string[]) => values.map((value) => ({ label: value, value }));
const slug: Field = { name: "slug", type: "text", required: true, unique: true, index: true, admin: { description: "Latin, same for every language (TZ 4)." } };
const statusBadge: Field = {
  name: "status",
  type: "select",
  required: true,
  defaultValue: "concept",
  options: options(["concept", "preparation", "pilot", "active"]),
  admin: { description: "Content rule 5: every project shows its status badge." },
};

export const Users: CollectionConfig = {
  slug: "users",
  auth: { tokenExpiration: 60 * 60 * 8, maxLoginAttempts: 5, lockTime: 15 * 60 * 1000 },
  admin: { useAsTitle: "email", group: "Admin" },
  access: { read: staff, create: admins, update: admins, delete: admins },
  fields: [
    { name: "name", type: "text" },
    { name: "roles", type: "select", hasMany: true, required: true, defaultValue: ["editor"], options: options(roles), access: { update: ({ req }) => admins({ req }) as boolean } },
    { name: "languages", type: "select", hasMany: true, options: options(["ru", "kk", "en", "zh", "hi", "pt-BR", "ar", "fa", "am", "id"]), admin: { description: "Editor/translator zone (TZ 3)." } },
  ],
};

export const Media: CollectionConfig = {
  slug: "media",
  admin: { group: "Content" },
  access: { read: anyone, create: editors, update: editors, delete: editors },
  upload: { mimeTypes: ["image/*", "application/pdf"] },
  fields: [{ name: "alt", type: "text", localized: true, required: true }],
};

export const Pages: CollectionConfig = {
  slug: "pages",
  admin: { useAsTitle: "title", group: "Content" },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: editors, update: translators, delete: admins },
  fields: [
    slug,
    { name: "title", type: "text", localized: true, required: true },
    { name: "description", type: "textarea", localized: true },
    { name: "content", type: "richText", localized: true },
    {
      name: "approvalRequired",
      type: "checkbox",
      admin: { description: "BRICS, President and legal pages: published only after the client's approval." },
    },
    { name: "approvedByClient", type: "checkbox", access: { update: superadminOnly } },
  ],
};

export const Clusters: CollectionConfig = {
  slug: "clusters",
  admin: { useAsTitle: "name", group: "Taxonomy" },
  access: { read: anyone, create: admins, update: translators, delete: admins },
  fields: [
    { name: "code", type: "number", required: true, unique: true },
    { name: "name", type: "text", localized: true, required: true },
    { name: "color", type: "text" },
  ],
};

export const Directions: CollectionConfig = {
  slug: "directions",
  admin: { useAsTitle: "name", group: "Taxonomy" },
  access: { read: anyone, create: admins, update: translators, delete: admins },
  fields: [
    { name: "code", type: "number", required: true, unique: true },
    { name: "name", type: "text", localized: true, required: true },
    { name: "cluster", type: "relationship", relationTo: "clusters", required: true },
    { name: "okedCodes", type: "text", hasMany: true, admin: { description: "OKED mapping (TZ 10). TODO(client)." } },
  ],
};

export const Regions: CollectionConfig = {
  slug: "regions",
  admin: { useAsTitle: "name", group: "Taxonomy" },
  access: { read: anyone, create: admins, update: translators, delete: admins },
  fields: [
    { name: "code", type: "text", required: true, unique: true },
    { name: "name", type: "text", localized: true, required: true },
    { name: "kind", type: "select", options: options(["city", "region", "special"]), required: true },
    { name: "point", type: "point", admin: { description: "Marker on the Kazakhstan map." } },
    { name: "geometry", type: "json", admin: { description: "GeoJSON boundary, when the client supplies one." } },
  ],
};

export const Countries: CollectionConfig = {
  slug: "countries",
  admin: { useAsTitle: "iso", group: "Taxonomy" },
  access: { read: anyone, create: editors, update: editors, delete: admins },
  fields: [
    { name: "iso", type: "text", required: true, unique: true, admin: { description: "ISO 3166-1 alpha-2. Names come from Intl in the page language." } },
    { name: "bricsStatus", type: "select", required: true, defaultValue: "none", options: options(["member", "partner", "invited", "none"]) },
    { name: "statusDate", type: "date" },
    { name: "source", type: "text", admin: { description: "Official source URL for the status (required for member/partner)." } },
  ],
};

export const Organizations: CollectionConfig = {
  slug: "organizations",
  admin: { useAsTitle: "name", group: "Catalog" },
  access: { read: staff, create: catalog, update: catalog, delete: admins },
  fields: [
    { name: "name", type: "text", localized: true, required: true },
    { name: "regNumber", type: "text", access: { read: identifiers }, admin: { description: "BIN or foreign registration number." } },
    { name: "country", type: "text", required: true },
    { name: "region", type: "relationship", relationTo: "regions" },
    { name: "oked", type: "text" },
    { name: "website", type: "text" },
    { name: "logo", type: "upload", relationTo: "media" },
  ],
};

export const Members: CollectionConfig = {
  slug: "members",
  admin: { useAsTitle: "fullName", group: "Catalog", defaultColumns: ["fullName", "tier", "profileStatus", "catalogConsent"] },
  access: { read: publicMembers, create: membership, update: catalog, delete: admins },
  fields: [
    slug,
    { name: "type", type: "select", required: true, options: options(applicantTypes) },
    { name: "fullName", type: "text", required: true },
    { name: "position", type: "text", localized: true },
    { name: "organization", type: "relationship", relationTo: "organizations" },
    { name: "idNumber", type: "text", access: { read: identifiers, update: identifiers }, admin: { description: "IIN/BIN — never shown publicly." } },
    { name: "country", type: "text", required: true },
    { name: "region", type: "relationship", relationTo: "regions" },
    { name: "city", type: "text", localized: true },
    { name: "languages", type: "text", hasMany: true },
    { name: "communities", type: "select", hasMany: true, options: options(communities) },
    { name: "directions", type: "relationship", relationTo: "directions", hasMany: true, maxRows: 3 },
    { name: "about", type: "textarea", localized: true },
    { name: "offer", type: "textarea", localized: true },
    { name: "seek", type: "textarea", localized: true },
    { name: "photo", type: "upload", relationTo: "media" },
    { name: "tier", type: "select", required: true, options: options(membershipTiers) },
    { name: "membershipStatus", type: "select", defaultValue: "candidate", options: options(["candidate", "active", "suspended", "expired"]) },
    { name: "membershipUntil", type: "date" },
    { name: "verified", type: "checkbox", admin: { description: "QORJYN-X verification." } },
    { name: "projects", type: "relationship", relationTo: "projects", hasMany: true },
    { name: "awards", type: "relationship", relationTo: "awards", hasMany: true },
    { name: "profileStatus", type: "select", defaultValue: "review", options: options(["review", "approved", "rejected"]), access: { update: ({ req }) => catalog({ req }) as boolean } },
    { name: "catalogConsent", type: "checkbox", defaultValue: false },
    {
      name: "consents",
      type: "array",
      admin: { description: "Every consent with its type, date and text version (TZ 10)." },
      fields: [
        { name: "type", type: "select", required: true, options: options(["personalData", "catalog", "news"]) },
        { name: "givenAt", type: "date", required: true },
        { name: "textVersion", type: "text", required: true },
      ],
    },
    { name: "hiddenFields", type: "text", hasMany: true, admin: { description: "Fields the member chose to hide in the catalog." } },
  ],
};

export const Applications: CollectionConfig = {
  slug: "applications",
  admin: { useAsTitle: "fullName", group: "CRM", defaultColumns: ["fullName", "kind", "status", "createdAt"] },
  access: { read: membership, create: membership, update: membership, delete: admins },
  fields: [
    { name: "kind", type: "select", required: true, options: options(["membership-application", "project-request", "event-registration", "media-request", "lead"]) },
    { name: "fullName", type: "text", required: true },
    { name: "email", type: "email" },
    { name: "phone", type: "text" },
    { name: "source", type: "text", admin: { description: "Page, project or UTM." } },
    { name: "tags", type: "text", hasMany: true },
    { name: "data", type: "json", access: { read: identifiers }, admin: { description: "Form data as submitted." } },
    { name: "status", type: "select", defaultValue: "new", options: options(["new", "inReview", "call", "approved", "rejected", "done"]) },
    { name: "manager", type: "relationship", relationTo: "users" },
    {
      name: "history",
      type: "array",
      fields: [
        { name: "status", type: "text", required: true },
        { name: "at", type: "date", required: true },
        { name: "by", type: "relationship", relationTo: "users" },
      ],
    },
    { name: "crmId", type: "text" },
  ],
};

export const Projects: CollectionConfig = {
  slug: "projects",
  admin: { useAsTitle: "name", group: "Content", defaultColumns: ["name", "group", "status"] },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: editors, update: translators, delete: admins },
  fields: [
    slug,
    { name: "key", type: "text", required: true, unique: true },
    { name: "name", type: "text", localized: true, required: true },
    { name: "slogan", type: "text", localized: true },
    { name: "summary", type: "textarea", localized: true },
    { name: "group", type: "select", required: true, options: options(projectGroups) },
    statusBadge,
    { name: "flagship", type: "checkbox" },
    { name: "sourceDocs", type: "text", admin: { description: "Numbers of the club's source documents." } },
    { name: "clusters", type: "relationship", relationTo: "clusters", hasMany: true },
    { name: "directions", type: "relationship", relationTo: "directions", hasMany: true },
    { name: "primaryCta", type: "text", localized: true },
    {
      name: "blocks",
      type: "json",
      localized: true,
      admin: { description: "Mini-portal blocks (content plan 6.1): problem, solution, how, audiences, params, roadmap." },
    },
    { name: "documents", type: "relationship", relationTo: "documents", hasMany: true },
    { name: "medicalDisclaimer", type: "checkbox", admin: { description: "Health projects: only through licensed partners." } },
  ],
};

export const Events: CollectionConfig = {
  slug: "events",
  admin: { useAsTitle: "name", group: "Content" },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: editors, update: translators, delete: admins },
  fields: [
    slug,
    { name: "name", type: "text", localized: true, required: true },
    { name: "startsAt", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
    { name: "endsAt", type: "date", admin: { date: { pickerAppearance: "dayAndTime" } } },
    { name: "venue", type: "text", localized: true },
    { name: "location", type: "point" },
    {
      name: "program",
      type: "array",
      fields: [
        { name: "day", type: "text", localized: true },
        { name: "title", type: "text", localized: true },
        { name: "text", type: "textarea", localized: true },
      ],
    },
    { name: "speakers", type: "relationship", relationTo: "members", hasMany: true },
    {
      name: "tickets",
      type: "array",
      fields: [
        { name: "type", type: "select", options: options(["participant", "exhibitor", "investor", "media"]) },
        { name: "price", type: "text" },
        { name: "quota", type: "number" },
      ],
    },
    { name: "streamUrl", type: "text", admin: { description: "Embed URL; BRICS videos only from official channels (youtube-nocookie)." } },
  ],
};

export const News: CollectionConfig = {
  slug: "news",
  admin: { useAsTitle: "title", group: "Content" },
  versions: { drafts: true },
  access: { read: publishedOrStaff, create: editors, update: translators, delete: admins },
  fields: [
    slug,
    { name: "title", type: "text", localized: true, required: true },
    { name: "excerpt", type: "textarea", localized: true },
    { name: "body", type: "richText", localized: true },
    { name: "cover", type: "upload", relationTo: "media" },
    { name: "publishedAt", type: "date" },
    { name: "projects", type: "relationship", relationTo: "projects", hasMany: true },
    { name: "clusters", type: "relationship", relationTo: "clusters", hasMany: true },
    { name: "regions", type: "relationship", relationTo: "regions", hasMany: true },
    { name: "countries", type: "relationship", relationTo: "countries", hasMany: true },
  ],
};

export const Documents: CollectionConfig = {
  slug: "documents",
  admin: { useAsTitle: "title", group: "Content" },
  access: { read: ({ req }) => (req.user ? true : { access: { equals: "public" } }), create: editors, update: editors, delete: admins },
  upload: { mimeTypes: ["application/pdf"] },
  fields: [
    { name: "title", type: "text", localized: true, required: true },
    { name: "type", type: "select", options: options(["memorandum", "order", "protocol", "presentation", "legal", "other"]) },
    { name: "access", type: "select", required: true, defaultValue: "public", options: options(["public", "members", "nda"]) },
    { name: "language", type: "text" },
  ],
};

export const Awards: CollectionConfig = {
  slug: "awards",
  admin: { useAsTitle: "name", group: "Content" },
  access: { read: anyone, create: editors, update: translators, delete: admins },
  fields: [
    { name: "name", type: "text", localized: true, required: true },
    { name: "degree", type: "text", localized: true },
    { name: "description", type: "textarea", localized: true, admin: { description: "State that it is an award of the club, not a state award." } },
  ],
};

export const AuditLog: CollectionConfig = {
  slug: "audit-log",
  admin: { group: "Admin", useAsTitle: "summary", defaultColumns: ["summary", "user", "createdAt"] },
  access: { read: admins, create: () => false, update: () => false, delete: () => false },
  fields: [
    { name: "summary", type: "text" },
    { name: "collection", type: "text", index: true },
    { name: "docId", type: "text" },
    { name: "operation", type: "select", options: options(["create", "update", "delete"]) },
    { name: "user", type: "relationship", relationTo: "users" },
  ],
};

export const collections = [Users, Media, Pages, Projects, Events, News, Documents, Awards, Members, Organizations, Applications, Clusters, Directions, Regions, Countries, AuditLog];
