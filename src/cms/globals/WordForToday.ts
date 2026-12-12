import type { GlobalConfig } from "payload";
import { imageField } from "@/cms/fields/image";
import { textareaField, textField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { httpsUrl } from "@/cms/validation";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

/** A link on this site (`/media`) or a full https link. */
const siteOrWebLink = (value: string | null | undefined) =>
  (typeof value === "string" && /^\/(?![/\\])/.test(value)) ||
  httpsUrl(value) === true ||
  "Use a page on this site, like /media, or a full link starting with https://.";

export const WordForToday: GlobalConfig = {
  slug: "word-for-today",
  label: "Word for Today",
  admin: { preview: adminPreview("word-for-today"), group: "Site", description: "The short devotional shown on the Home page." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    textField("title", "The word's title."),
    {
      name: "date",
      type: "date",
      required: true,
      admin: { date: { pickerAppearance: "dayOnly" }, description: "The day it is for." },
    },
    textareaField("excerpt", "The word itself, a few sentences."),
    imageField("image", { label: "Image", description: "The photo behind it." }),
    {
      name: "href",
      type: "text",
      label: "Read more link",
      required: true,
      validate: siteOrWebLink,
      admin: { description: "Where Read more goes: a page on this site, like /media, or a full link." },
    },
  ],
  hooks: { afterChange: [revalidateGlobal("word-for-today")] },
};
