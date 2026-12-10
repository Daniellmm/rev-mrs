import path from "node:path";
import type { CollectionConfig } from "payload";
import { loggedIn, publishedOrLoggedIn } from "@/cms/access";
import { uploadsDir } from "@/cms/env";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { coverField } from "@/cms/fields/cover";
import { setDurationFromFile } from "@/cms/hooks/audio-duration";
import { revalidateCollection } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";

/** Audio teachings for the Media page's Listen row and the docked player. */
export const AudioMessages: CollectionConfig = {
  slug: "audio-messages",
  labels: { singular: "Audio message", plural: "Audio messages" },
  admin: { preview: adminPreview("audio-messages"), group: "Media", useAsTitle: "title", defaultColumns: ["title", "recordedAt", "duration", "_status"] },
  // Visitors may fetch published messages (and their files) only: spec §3.6.
  access: { read: publishedOrLoggedIn, create: loggedIn, update: loggedIn, delete: loggedIn },
  versions: { drafts: true, maxPerDoc: 20 },
  upload: {
    staticDir: path.join(uploadsDir(), "audio"),
    mimeTypes: ["audio/mpeg", "audio/mp4", "audio/x-m4a", "audio/aac", "audio/wav", "audio/x-wav", "audio/wave"],
  },
  fields: [
    { name: "title", type: "text", required: true, admin: { description: "The message's title, as listeners see it." } },
    accentHeadingField("heading", { label: "Cover heading", description: "The title as drawn on the cover." }),
    {
      name: "recordedAt",
      type: "date",
      label: "Recorded",
      required: true,
      timezone: true,
      admin: { date: { pickerAppearance: "dayAndTime" }, description: "When it was preached, in Lagos time. Newest are listed first." },
    },
    coverField("The design of the drawn cover."),
    {
      name: "duration",
      type: "number",
      label: "Length (seconds)",
      admin: { readOnly: true, description: "Read from the file when you upload it." },
    },
    {
      name: "placeholder",
      type: "checkbox",
      label: "Show the Placeholder note",
      admin: { description: "Marks a stand-in recording on its card." },
    },
  ],
  hooks: {
    beforeChange: [setDurationFromFile],
    ...revalidateCollection("audio-messages"),
  },
};
