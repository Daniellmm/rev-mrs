import type { GlobalConfig } from "payload";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { imageField, imagesField } from "@/cms/fields/image";
import { paragraphsField } from "@/cms/fields/paragraphs";
import { textareaField, textField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

export const About: GlobalConfig = {
  slug: "about",
  label: "About",
  admin: { preview: adminPreview("about"), group: "Pages", description: "The About page. Its books come from the shop's books." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    {
      name: "hero",
      type: "group",
      admin: { description: "The first screen." },
      fields: [
        imageField("portrait", { label: "Portrait", description: "The large photo in the middle." }),
        imagesField("collage", { label: "Collage", description: "The photos around the portrait.", count: 8 }),
        textField("line", "The line under the photos."),
      ],
    },
    {
      name: "story",
      type: "group",
      admin: { description: "Rev. Stella's story." },
      fields: [
        textField("sideLabel", "The small label down the side, like OUR PASTOR.", { label: "Side label" }),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        paragraphsField("paragraphs", { label: "Paragraphs", description: "The story." }),
        imageField("portrait", { label: "Portrait", description: "The photo beside the story." }),
      ],
    },
    accentHeadingField("quote", { label: "Quote", description: "The large quote between the sections." }),
    {
      name: "journey",
      type: "group",
      admin: { description: "The timeline." },
      fields: [
        textField("label", "The small line above the heading."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        {
          name: "milestones",
          type: "array",
          labels: { singular: "Milestone", plural: "Milestones" },
          admin: { description: "They are shown oldest first, whatever order you add them in." },
          fields: [
            { name: "year", type: "number", required: true, admin: { description: "Like 1994." } },
            textField("title", "Like Ordained."),
            textareaField("description", "One sentence."),
          ],
        },
      ],
    },
    {
      name: "books",
      type: "group",
      admin: { description: "The books row. The books are the shop's books, oldest first." },
      fields: [
        textField("label", "The small line above the heading."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
      ],
    },
    {
      name: "closing",
      type: "group",
      admin: { description: "The last section, which links to Events." },
      fields: [accentHeadingField("heading", { label: "Heading", description: "The section's heading." })],
    },
  ],
  hooks: { afterChange: [revalidateGlobal("about")] },
};
