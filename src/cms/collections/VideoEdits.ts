import type { CollectionConfig } from "payload";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { imageField } from "@/cms/fields/image";
import { revalidateCollection } from "@/cms/hooks/revalidate";
import { youtubeId } from "@/cms/validation";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

/** Optional changes to how one YouTube video appears on the Media page. */
export const VideoEdits: CollectionConfig = {
  slug: "video-edits",
  labels: { singular: "Video edit", plural: "Video edits" },
  admin: {
    preview: adminPreview("video-edits"),
    group: "Media",
    useAsTitle: "youtubeId",
    defaultColumns: ["youtubeId", "title", "hidden", "_status"],
    description: "Videos come from YouTube by themselves. Add an edit only to change how one of them appears.",
  },
  versions: { drafts: autosaveDrafts, maxPerDoc: 20 },
  fields: [
    {
      name: "youtubeId",
      type: "text",
      label: "YouTube ID",
      required: true,
      unique: true,
      validate: (value: string | null | undefined) => youtubeId(value),
      admin: { description: "The 11 characters after watch?v= in the video's link, like mKO4UDsEkzI." },
    },
    { name: "title", type: "text", admin: { description: "Optional. A cleaner title than the one on YouTube." } },
    accentHeadingField("heading", {
      label: "Heading",
      description: "Optional. Which words of the title take the accent. Leave empty to accent the last word.",
      optional: true,
    }),
    { name: "summary", type: "textarea", admin: { description: "Optional. A sentence or two shown in the spotlight." } },
    {
      name: "frame",
      type: "select",
      label: "Spotlight picture",
      options: [
        { label: "Still 1", value: "still-1" },
        { label: "Still 2", value: "still-2" },
        { label: "Still 3", value: "still-3" },
        { label: "Custom image", value: "custom" },
      ],
      admin: { description: "Optional. One of YouTube's three stills, or your own image. Leave empty for Still 2." },
    },
    {
      ...imageField("customImage", { label: "Custom image", description: "The image to show instead of a still.", optional: true }),
      validate: (value: unknown, { siblingData }: { siblingData: { frame?: string } }) =>
        siblingData.frame === "custom" && !value ? "Pick the image to show, or choose a still." : true,
      admin: {
        description: "The image to show instead of a still.",
        condition: (_, siblingData) => siblingData?.frame === "custom",
      },
    },
    {
      name: "previewStart",
      type: "number",
      label: "Preview starts at (seconds)",
      min: 0,
      admin: { description: "Optional. Where the silent spotlight preview starts. Leave empty for 30." },
    },
    { name: "hidden", type: "checkbox", label: "Hide this video", admin: { description: "Hidden videos don't appear on the site." } },
  ],
  hooks: {
    ...revalidateCollection("video-edits"),
  },
};
