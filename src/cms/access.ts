import type { Access, FieldAccess } from "payload";

/**
 * Who may do what (spec §5, Roles and access). Payload's own default, used wherever a
 * collection sets nothing, is "signed-in users only", which keeps the REST API closed.
 */

type Role = "admin" | "editor";

const roleOf = (user: unknown): Role | undefined => (user as { role?: Role } | null | undefined)?.role;

export const anyone: Access = () => true;

export const loggedIn: Access = ({ req }) => Boolean(req.user);

/** Visitors see published documents only; with drafts on, plain public read would expose drafts. */
export const publishedOrLoggedIn: Access = ({ req }) => (req.user ? true : { _status: { equals: "published" } });

export const isAdmin: Access = ({ req }) => roleOf(req.user) === "admin";

/** Admins manage every account; editors only their own. */
export const adminOrSelf: Access = ({ req }) => {
  if (!req.user) return false;
  if (roleOf(req.user) === "admin") return true;
  return { id: { equals: req.user.id } };
};

export const isAdminField: FieldAccess = ({ req }) => roleOf(req.user) === "admin";
