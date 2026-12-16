import type { GlobalConfig } from "payload";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { textareaField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

export const EventsPage: GlobalConfig = {
  slug: "events-page",
  label: "Events page",
  admin: { preview: adminPreview("events-page"), group: "Pages", description: "The Events page. The events themselves are in Events." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    accentHeadingField("title", { label: "Title", description: "The page's title." }),
    textareaField("intro", "The sentence under the title."),
    {
      name: "images",
      type: "upload",
      relationTo: "images",
      hasMany: true,
      required: true,
      minRows: 1,
      admin: { description: "At least one photo for the top of the page." },
    },
    textareaField("comingSoon", "Shown on the Events page when there are no upcoming events.", { label: "Coming soon text" }),
    {
      name: "labels",
      type: "group",
      label: "Words on the pages",
      admin: { description: "Headings and button words on the Events page." },
      fields: [
        { name: "nextUp", type: "text", required: true, defaultValue: "Next up", admin: { description: "Over the next gathering on the Events page." } },
        { name: "upcoming", type: "text", required: true, defaultValue: "Upcoming", admin: { description: "Over the list of later dates." } },
        { name: "register", type: "text", required: true, defaultValue: "Register", admin: { description: "On the button of an event whose link is for registering." } },
        { name: "visitWebsite", type: "text", required: true, defaultValue: "Visit website", admin: { description: "On the button of an event whose link is its website." } },
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal("events-page")] },
};
