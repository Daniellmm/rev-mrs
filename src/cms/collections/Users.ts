import type { CollectionConfig } from "payload";

/** Editors who can log in to the dashboard. Task 8 completes it. */
export const Users: CollectionConfig = {
  slug: "users",
  auth: true,
  admin: { useAsTitle: "email" },
  fields: [{ name: "name", type: "text" }],
};
