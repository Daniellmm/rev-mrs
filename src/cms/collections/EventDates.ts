import type { CollectionConfig } from "payload";
import { imageField } from "@/cms/fields/image";
import { revalidateCollection } from "@/cms/hooks/revalidate";
import { endsAfterStart, optionalHttpsUrl } from "@/cms/validation";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

/** Dated gatherings. The next one is shown in the Home hero and the Events menu. */
export const EventDates: CollectionConfig = {
  slug: "event-dates",
  labels: { singular: "Event", plural: "Events" },
  admin: { preview: adminPreview("event-dates"), group: "Events", useAsTitle: "title", defaultColumns: ["title", "startsAt", "location", "registration", "_status"] },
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
    {
      name: "endsAt",
      type: "date",
      label: "Ends",
      timezone: true,
      validate: (value: Date | string | null | undefined, { siblingData }: { siblingData: { startsAt?: Date | string | null } }) =>
        endsAfterStart(value ? String(value) : null, siblingData.startsAt ? String(siblingData.startsAt) : null),
      admin: { date: { pickerAppearance: "dayAndTime" }, description: "Optional. When it ends, for gatherings over several days." },
    },
    { name: "location", type: "text", required: true, admin: { description: "The city and country, like Lagos, Nigeria." } },
    { name: "venue", type: "text", admin: { description: "Optional. The place, like Bethel Hall, 12 Allen Avenue, Ikeja." } },
    { name: "description", type: "textarea", admin: { description: "Optional. One or two sentences about this date.", rows: 3 } },
    {
      name: "link",
      type: "text",
      validate: (value: string | null | undefined) => optionalHttpsUrl(value),
      admin: { description: "Optional. The event's own website or registration page, starting with https://." },
    },
    {
      name: "linkKind",
      type: "select",
      label: "Button",
      required: true,
      defaultValue: "register",
      options: [
        { label: "Register", value: "register" },
        { label: "Visit website", value: "website" },
      ],
      admin: { description: "What the button says.", condition: (_, siblingData) => Boolean(siblingData?.link) },
    },
    {
      name: "registration",
      type: "select",
      required: true,
      defaultValue: "none",
      options: [
        { label: "No registration", value: "none" },
        { label: "Registration opens soon", value: "soon" },
        { label: "Registration open", value: "open" },
      ],
      admin: { description: "Whether people can register for this date." },
    },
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
