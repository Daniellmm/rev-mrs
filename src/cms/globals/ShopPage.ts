import type { GlobalConfig, Validate } from "payload";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { textareaField, textField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { featuredPublished } from "@/cms/validation";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

/** The picked item's id, whether the value arrives as an id or as a loaded document. */
const idOf = (value: unknown): number | string | undefined => {
  if (typeof value === "number" || typeof value === "string") return value === "" ? undefined : value;
  if (value && typeof value === "object" && "id" in value) return idOf((value as { id: unknown }).id);
  return undefined;
};

const publishedItem: Validate = async (value, { req }) => {
  const id = idOf(value);
  if (id === undefined) return "Pick the featured item.";
  const item = await req.payload.findByID({ collection: "shop-items", id, depth: 0, disableErrors: true });
  return featuredPublished(item?._status);
};

export const ShopPage: GlobalConfig = {
  slug: "shop-page",
  label: "Shop page",
  admin: { preview: adminPreview("shop-page"), group: "Pages", description: "The Shop page's words. The items themselves are Shop items." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    textField("title", "The page's title, read by screen readers and search engines."),
    textareaField("description", "One or two sentences for search engines and link previews."),
    {
      name: "featured",
      type: "group",
      admin: { description: "The item at the top of the page." },
      fields: [
        {
          name: "item",
          type: "relationship",
          relationTo: "shop-items",
          required: true,
          validate: publishedItem,
          admin: { description: "A published shop item." },
        },
        textField("label", "The tag on it, like New release."),
      ],
    },
    {
      name: "books",
      type: "group",
      admin: { description: "The books section." },
      fields: [
        textField("label", "The section's name in the jump links, like Books."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
      ],
    },
    {
      name: "resources",
      type: "group",
      admin: { description: "The courses and series section." },
      fields: [
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        textField("courses", "The courses group's name, like Courses."),
        textField("series", "The series group's name, like Teaching series."),
      ],
    },
    {
      name: "closing",
      type: "group",
      admin: { description: "The bulk orders section at the bottom." },
      fields: [
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        textareaField("text", "The sentence under the heading."),
        textField("subject", "The subject of the email its button starts.", { label: "Email subject" }),
      ],
    },
    textField("notice", "A note in the Where to buy sheet. Leave empty to hide it.", { optional: true }),
  ],
  hooks: { afterChange: [revalidateGlobal("shop-page")] },
};
