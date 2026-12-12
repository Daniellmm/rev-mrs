import type { GlobalConfig } from "payload";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { textareaField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

export const EventsPage: GlobalConfig = {
  slug: "events-page",
  label: "Events page",
  admin: { preview: adminPreview("events-page"), group: "Pages", description: "The Events page, and the words on every programme's page." },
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
    textareaField("comingSoon", "Shown while the calendar is being prepared.", { label: "Coming soon text" }),
    textareaField("programmeComingSoon", "Shown on each programme's page until its dates are set.", {
      label: "Programme pages: coming soon text",
    }),
  ],
  hooks: { afterChange: [revalidateGlobal("events-page")] },
};
