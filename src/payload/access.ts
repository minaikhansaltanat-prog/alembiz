import type { Access, FieldAccess, PayloadRequest, Where } from "payload";

// TZ 3: role model (RBAC). Visitors, candidates and members use the public site; these roles work in the admin panel.
export const roles = ["superadmin", "admin", "editor", "translator", "catalogModerator", "membershipManager"] as const;
export type Role = (typeof roles)[number];

const userRoles = (req: PayloadRequest): Role[] => ((req.user as { roles?: Role[] } | null)?.roles ?? []) as Role[];
export const hasRole =
  (...allowed: Role[]) =>
  ({ req }: { req: PayloadRequest }) =>
    userRoles(req).some((r) => r === "superadmin" || r === "admin" || allowed.includes(r));

export const anyone: Access = () => true;
export const staff: Access = ({ req }) => Boolean(req.user);
export const admins: Access = hasRole();
export const editors: Access = hasRole("editor");
export const translators: Access = hasRole("editor", "translator");
export const catalog: Access = hasRole("catalogModerator");
export const membership: Access = hasRole("membershipManager");

/** Published documents for visitors, everything for staff. */
export const publishedOrStaff: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });

/** Catalog: visitors see only approved profiles whose owners agreed to publication (TZ 1.6). */
export const publicMembers: Access = ({ req }) =>
  req.user ? true : ({ and: [{ catalogConsent: { equals: true } }, { profileStatus: { equals: "approved" } }] } as Where);

/** Personal identifiers (IIN/BIN) are visible to membership managers and admins only. */
export const identifiers: FieldAccess = ({ req }) => hasRole("membershipManager")({ req });

/** BRICS, President and legal pages need the client's approval (TZ 3: superadmin approves publication). */
export const superadminOnly: FieldAccess = ({ req }) => userRoles(req).includes("superadmin");
