import type { CollectionConfig } from "payload";
import { accentHeadingField, titleFromHeadingField } from "@/cms/fields/accentHeading";
import { imageField } from "@/cms/fields/image";
import { slugField } from "@/cms/fields/slug";
import { fillTitleAndSlugHook } from "@/cms/hooks/fill-title-and-slug";
import { revalidateCollection } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

/** Gatherings that come round again, each with its own page. Drag them to set the menu order. */
export const EventProgrammes: CollectionConfig = {
  slug: "event-programmes",
  labels: { singular: "Event programme", plural: "Event programmes" },
  orderable: true,
  admin: { preview: adminPreview("event-programmes"), group: "Events", useAsTitle: "title", defaultColumns: ["title", "short", "_status"] },
  versions: { drafts: autosaveDrafts, maxPerDoc: 20 },
  fields: [
    slugField(),
    accentHeadingField("heading", {
      label: "Heading",
      description: "The name as shown on its page.",
      accents: "exactly-one",
    }),
    titleFromHeadingField(),
    { name: "short", type: "text", label: "Short name", admin: { description: "What people call it for short, like BBR. Optional." } },
    { name: "blurb", type: "text", required: true, admin: { description: "One or two sentences for the menu and its page." } },
    imageField("image", { label: "Image", description: "The photo for the menu and the top of its page." }),
    {
      name: "about",
      type: "textarea",
      label: "About",
      admin: { description: "What it is, who it's for and what to expect. Leave a blank line between paragraphs.", rows: 8 },
    },
    {
      name: "faqs",
      type: "array",
      label: "Good to know",
      labels: { singular: "Question", plural: "Questions" },
      admin: { description: "Questions people ask, like Who should attend?, What should I bring? or Does it cost anything?" },
      fields: [
        { name: "question", type: "text", required: true, admin: { description: "Like Who should attend?" } },
        { name: "answer", type: "textarea", required: true, admin: { description: "A short, friendly answer.", rows: 3 } },
      ],
    },
    {
      name: "gallery",
      type: "upload",
      relationTo: "images",
      hasMany: true,
      label: "Gallery",
      admin: { description: "Photos from past editions." },
    },
  ],
  hooks: {
    beforeValidate: [fillTitleAndSlugHook],
    ...revalidateCollection("event-programmes"),
  },
};
