import type { Block, GlobalConfig } from "payload";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { imageField, imagesField } from "@/cms/fields/image";
import { linesField, paragraphsField } from "@/cms/fields/paragraphs";
import { textareaField, textField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { exactCount } from "@/cms/validation";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

const book: Block = {
  slug: "book",
  labels: { singular: "Book", plural: "Books" },
  fields: [
    {
      name: "item",
      type: "relationship",
      relationTo: "shop-items",
      label: "Book",
      required: true,
      filterOptions: { kind: { equals: "book" } },
      admin: { description: "Its title, blurb and mockup come from the shop." },
    },
  ],
};

const videoSeries: Block = {
  slug: "videoSeries",
  labels: { singular: "Video series", plural: "Video series" },
  fields: [
    textField("title", "The series' name."),
    textField("blurb", "One short line for the card."),
    imageField("image", { label: "Image", description: "The photo on the card." }),
  ],
};

export const Home: GlobalConfig = {
  slug: "home",
  label: "Home",
  admin: { preview: adminPreview("home"), group: "Pages", description: "The home page, section by section." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    {
      name: "hero",
      type: "group",
      admin: { description: "The first screen." },
      fields: [
        textField("label", "The small line above the name, like WELCOME TO THE MINISTRY OF."),
        textField("tagline", "The line under the name."),
        imageField("portrait", {
          label: "Portrait",
          description: "The cut-out photo beside the name: a PNG with a transparent background.",
        }),
      ],
    },
    {
      name: "meet",
      type: "group",
      label: "Meet the pastor",
      admin: { description: "The introduction to Rev. Stella." },
      fields: [
        textField("sideLabel", "The small label down the side, like OUR PASTOR.", { label: "Side label" }),
        textField("label", "The small line above the heading."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        paragraphsField("paragraphs", { label: "Paragraphs", description: "The introduction." }),
        {
          name: "stats",
          type: "array",
          labels: { singular: "Number", plural: "Numbers" },
          validate: (value: unknown) => exactCount(4)(Array.isArray(value) ? value : undefined),
          admin: { description: "Exactly 4 numbers, like 30+ Years of ministry." },
          fields: [
            {
              type: "row",
              fields: [
                { name: "value", type: "number", required: true, admin: { description: "The number, like 30." } },
                textField("suffix", "Optional, like +.", { optional: true }),
                textField("label", "Like Years of ministry."),
              ],
            },
          ],
        },
        imageField("portrait", { label: "Portrait", description: "The photo beside the introduction." }),
      ],
    },
    {
      name: "teachings",
      type: "group",
      admin: { description: "The row of books and video series." },
      fields: [
        textField("label", "The small line above the heading, like DISCOVER."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        textareaField("intro", "The sentence beside the heading."),
        {
          name: "entries",
          type: "blocks",
          label: "Cards",
          blocks: [book, videoSeries],
          admin: { description: "The cards, in order. A book card opens its shop page; a video series opens Media." },
        },
      ],
    },
    {
      name: "mission",
      type: "group",
      admin: { description: "The band of words and the quote." },
      fields: [
        linesField("words", { label: "Words", description: "The large words, like Faith." }),
        accentHeadingField("quote", { label: "Quote", description: "The line under the words." }),
      ],
    },
    {
      name: "newsletter",
      type: "group",
      admin: { description: "The sign-up band." },
      fields: [textField("heading", "Like Stay connected."), textareaField("text", "The sentence under the heading.")],
    },
    {
      name: "social",
      type: "group",
      admin: { description: "The social media section." },
      fields: [
        textField("label", "The small line above the heading."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        textareaField("text", "The sentence under the heading."),
        imagesField("collage", { label: "Collage", description: "The photos around the section.", count: 6 }),
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal("home")] },
};
