import { describe, expect, it } from "vitest";
import { adminOrSelf, anyone, isAdmin, isAdminField, loggedIn, publishedOrLoggedIn } from "./access";

const editor = { id: 2, role: "editor" };
const admin = { id: 1, role: "admin" };
const args = ({ user }: { user: object | null }) => ({ req: { user } }) as never;

describe("access", () => {
  it("lets visitors read only published documents, and signed-in users read everything", () => {
    expect(publishedOrLoggedIn(args({ user: null }))).toEqual({ _status: { equals: "published" } });
    expect(publishedOrLoggedIn(args({ user: editor }))).toBe(true);
  });

  it("lets editors manage only their own account, and admins every account", () => {
    expect(adminOrSelf(args({ user: editor }))).toEqual({ id: { equals: editor.id } });
    expect(adminOrSelf(args({ user: admin }))).toBe(true);
    expect(adminOrSelf(args({ user: null }))).toBe(false);
  });

  it("keeps admin-only actions and fields from editors", () => {
    expect(isAdmin(args({ user: editor }))).toBe(false);
    expect(isAdmin(args({ user: admin }))).toBe(true);
    expect(isAdminField(args({ user: editor }))).toBe(false);
    expect(isAdminField(args({ user: admin }))).toBe(true);
  });

  it("anyone means anyone; loggedIn needs a user", () => {
    expect(anyone(args({ user: null }))).toBe(true);
    expect(loggedIn(args({ user: null }))).toBe(false);
    expect(loggedIn(args({ user: editor }))).toBe(true);
  });
});
