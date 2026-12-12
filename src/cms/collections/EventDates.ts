import type { CollectionConfig } from "payload";
import { imageField } from "@/cms/fields/image";
import { revalidateCollection } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

/** Dated gatherings. The next one is shown in the Home hero and the Events menu. */
export const EventDates: CollectionConfig = {
  slug: "event-dates",
  labels: { singular: "Event date", plural: "Event dates" },
  admin: { preview: adminPreview("event-dates"), group: "Events", useAsTitle: "title", defaultColumns: ["title", "startsAt", "location", "_status"] },
  versions: { drafts: autosaveDrafts, maxPerDoc: 20 },
  fields: [
    { name: "title", type: "text", required: true, admin: { description: "The name of the gathering." } },
    {
      name: "startsAt",
      type: "date",
      label: "Date and time",
      required: true,
      timezone: true,
      admin: { date: { pickerAppearance: "dayAndTime" }, description: "When it starts, in Lagos time." },
    },
    { name: "location", type: "text", required: true, admin: { description: "The city and country, like Lagos, Nigeria." } },
    imageField("image", { label: "Image", description: "The photo on its card." }),
    {
      name: "programme",
      type: "relationship",
      relationTo: "event-programmes",
      admin: { description: "Optional. If this is a date of a programme, its card links to that programme's page." },
    },
  ],
  hooks: {
    ...revalidateCollection("event-dates"),
  },
};
