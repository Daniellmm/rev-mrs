import type { CollectionConfig } from "payload";
import { adminOrSelf, isAdmin, isAdminField } from "@/cms/access";

/** People who can sign in to the dashboard. Admins also manage accounts. */
export const Users: CollectionConfig = {
  slug: "users",
  labels: { singular: "User", plural: "Users" },
  auth: true,
  admin: { group: "Admin", useAsTitle: "email", defaultColumns: ["name", "email", "role"] },
  access: { read: adminOrSelf, update: adminOrSelf, create: isAdmin, delete: isAdmin },
  fields: [
    { name: "name", type: "text", required: true, admin: { description: "Shown in the dashboard." } },
    {
      name: "role",
      type: "select",
      required: true,
      defaultValue: "editor",
      saveToJWT: true,
      options: [
        { label: "Admin", value: "admin" },
        { label: "Editor", value: "editor" },
      ],
      access: { update: isAdminField },
      admin: { description: "Editors can change all the content. Admins can also add and remove accounts." },
    },
  ],
};
