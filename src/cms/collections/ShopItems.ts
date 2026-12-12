import type { Block, CollectionConfig } from "payload";
import { accentHeadingField, titleFromHeadingField } from "@/cms/fields/accentHeading";
import { coverField } from "@/cms/fields/cover";
import { imageField } from "@/cms/fields/image";
import { linesField, paragraphsField } from "@/cms/fields/paragraphs";
import { slugField } from "@/cms/fields/slug";
import { fillTitleAndSlugHook } from "@/cms/hooks/fill-title-and-slug";
import { revalidateCollection } from "@/cms/hooks/revalidate";
import { formatsRule, metaForKind, storeHref } from "@/cms/validation";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

const label = (description: string) => ({ name: "label", type: "text", required: true, admin: { description } }) as const;
const detail = (description: string) => ({ name: "detail", type: "text", admin: { description } }) as const;

const store: Block = {
  slug: "store",
  labels: { singular: "Store link", plural: "Store links" },
  fields: [
    label("The button's words, like Buy on Selar."),
    detail("An optional line under it, like Pay by card and download straight away."),
    {
      name: "href",
      type: "text",
      label: "Link",
      required: true,
      validate: (value: string | null | undefined) => storeHref(value),
      admin: { description: "The full link, starting with https://. Type # while the store isn't ready." },
    },
  ],
};

const whatsapp: Block = {
  slug: "whatsapp",
  labels: { singular: "Order on WhatsApp", plural: "Order on WhatsApp" },
  fields: [
    label("The button's words, like Order on WhatsApp. The chat opens with the ministry's number."),
    detail("An optional line under it."),
  ],
};

const email: Block = {
  slug: "email",
  labels: { singular: "Order by email", plural: "Order by email" },
  fields: [
    label("The button's words, like Order by email. The email goes to the ministry's address."),
    detail("An optional line under it."),
  ],
};

export const ShopItems: CollectionConfig = {
  slug: "shop-items",
  labels: { singular: "Shop item", plural: "Shop items" },
  admin: { preview: adminPreview("shop-items"), group: "Shop", useAsTitle: "title", defaultColumns: ["title", "kind", "year", "_status"] },
  versions: { drafts: autosaveDrafts, maxPerDoc: 20 },
  fields: [
    {
      name: "kind",
      type: "select",
      required: true,
      defaultValue: "book",
      options: [
        { label: "Book", value: "book" },
        { label: "Course", value: "course" },
        { label: "Series", value: "series" },
      ],
      admin: { description: "Books are listed first, then courses, then teaching series." },
    },
    slugField(),
    accentHeadingField("heading", {
      label: "Heading",
      description: "The title as shown on the item's page and cover.",
      accents: "at-least-one",
    }),
    titleFromHeadingField(),
    { name: "blurb", type: "text", required: true, admin: { description: "One short line for the card." } },
    { name: "year", type: "number", required: true, admin: { description: "The year it came out. Books are listed newest first." } },
    {
      name: "meta",
      type: "text",
      label: "Meta line",
      validate: (value: string | null | undefined, { siblingData }: { siblingData: { kind?: string } }) =>
        metaForKind(value, siblingData.kind),
      admin: {
        condition: (_, siblingData) => siblingData?.kind !== "book",
        description: "Shown on the card, like 8 weeks · Online.",
      },
    },
    coverField("The design of the drawn cover, used when there is no cover photo."),
    imageField("image", {
      label: "Front cover",
      description: "A photo of the flat front cover. Leave empty to use the drawn cover.",
      optional: true,
    }),
    {
      ...imageField("mockup", {
        label: "Book mockup",
        description: "The 3D book picture shown whole on About and Home.",
        optional: true,
      }),
      validate: (value: unknown, { siblingData }: { siblingData: { kind?: string } }) =>
        siblingData.kind === "book" && !value ? "Books need a mockup for About and Home." : true,
      admin: {
        description: "The 3D book picture shown whole on About and Home.",
        condition: (_, siblingData) => siblingData?.kind === "book",
      },
    },
    {
      name: "formats",
      type: "array",
      labels: { singular: "Format", plural: "Formats" },
      // Shows the * like other required fields; the rule below still gives the message.
      required: true,
      validate: (value) => formatsRule(value as Parameters<typeof formatsRule>[0]),
      admin: { description: "Each way it is sold, like Paperback or Ebook, with its prices and where to buy it." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", required: true, admin: { description: "Paperback, Ebook, Audio download…" } },
            { name: "priceNgn", type: "number", label: "Price (₦)", required: true, min: 0, admin: { description: "In naira, like 7500." } },
            { name: "priceUsd", type: "number", label: "Price ($)", required: true, min: 0, admin: { description: "In dollars, like 14.99." } },
          ],
        },
        { name: "note", type: "text", admin: { description: "A short line under the price, like Ships in 3–5 days." } },
        {
          name: "buy",
          type: "blocks",
          label: "Ways to buy",
          blocks: [store, whatsapp, email],
          admin: { description: "At least one: a store link, WhatsApp or email." },
        },
      ],
    },
    paragraphsField("description", { label: "Description", description: "The text on the item's page." }),
    {
      name: "details",
      type: "array",
      labels: { singular: "Detail", plural: "Details" },
      admin: { description: "Facts listed on the page, like Pages: 184." },
      fields: [
        {
          type: "row",
          fields: [
            { name: "label", type: "text", required: true, admin: { description: "Like Pages." } },
            { name: "value", type: "text", required: true, admin: { description: "Like 184." } },
          ],
        },
      ],
    },
    linesField("contents", { label: "Contents", description: "The chapters, lessons or messages." }),
    accentHeadingField("excerpt", {
      label: "Excerpt",
      description: "An optional line quoted from it, shown large on the page.",
      optional: true,
    }),
  ],
  hooks: {
    beforeValidate: [fillTitleAndSlugHook],
    ...revalidateCollection("shop-items"),
  },
};
