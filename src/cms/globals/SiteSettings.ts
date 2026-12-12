import type { GlobalConfig } from "payload";
import { socialLabels } from "@/content/ui";
import { linesField } from "@/cms/fields/paragraphs";
import { textareaField, textField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { httpsUrl, storeHref } from "@/cms/validation";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

export const SiteSettings: GlobalConfig = {
  slug: "site-settings",
  label: "Site settings",
  admin: { preview: adminPreview("site-settings"), group: "Site", description: "Details used across the whole site." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    {
      name: "fullName",
      type: "group",
      label: "Full name",
      admin: { description: "Shown in full in the Home hero. The logo stays REV. Stella." },
      fields: [
        {
          type: "row",
          fields: [
            textField("title", "Like Rev."),
            textField("first", "The first name.", { label: "First name" }),
            textField("last", "The surname.", { label: "Last name" }),
          ],
        },
      ],
    },
    textareaField("description", "One or two sentences that search engines and link previews show.", {
      label: "Site description",
    }),
    {
      type: "row",
      fields: [
        textField("phone", "With the country code, like +234 701 325 7472. WhatsApp links use it too."),
        {
          name: "email",
          type: "email",
          required: true,
          admin: { description: "Where the site's email links go." },
        },
      ],
    },
    {
      name: "office",
      type: "group",
      admin: { description: "The office shown on the Contact page." },
      fields: [
        textField("name", "Like Men of Issachar Vision HQ."),
        linesField("address", { label: "Address", description: "The address lines." }),
        textField("mapQuery", "What to search for on Google Maps to find the office.", { label: "Google Maps search text" }),
        textField("placeId", "Google's ID for the place, so the map pin lands on the building.", { label: "Google place ID" }),
      ],
    },
    {
      name: "giveHref",
      type: "text",
      label: "Give link",
      required: true,
      validate: (value: string | null | undefined) =>
        storeHref(value) === true || "Use a full link starting with https://, or # while it isn't ready.",
      admin: { description: "Where the Give button goes. Type # while it isn't ready." },
    },
    {
      name: "scripture",
      type: "group",
      admin: { description: "The verse in the footer." },
      fields: [textareaField("text", "The verse."), textField("reference", "Like Isaiah 60:1.")],
    },
    textField("footerLine", "The line at the top of the footer.", { label: "Footer line" }),
    {
      name: "socials",
      type: "array",
      label: "Social links",
      labels: { singular: "Social link", plural: "Social links" },
      admin: { description: "In the order they appear." },
      fields: [
        {
          type: "row",
          fields: [
            {
              name: "platform",
              type: "select",
              required: true,
              options: Object.entries(socialLabels).map(([value, label]) => ({ label, value })),
              admin: { description: "The site shows its name and icon." },
            },
            textField("handle", "Like @stellaajetomobi."),
            {
              name: "url",
              type: "text",
              label: "Link",
              required: true,
              validate: (value: string | null | undefined) => httpsUrl(value),
              admin: { description: "The full link, starting with https://." },
            },
          ],
        },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal("site-settings")] },
};
