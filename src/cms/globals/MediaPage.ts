import type { GlobalConfig } from "payload";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { textareaField, textField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

export const MediaPage: GlobalConfig = {
  slug: "media-page",
  label: "Media page",
  admin: { preview: adminPreview("media-page"), group: "Pages", description: "The Media page's words. Videos come from YouTube by themselves." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    textField("title", "The page's title, read by screen readers and search engines."),
    textareaField("description", "One or two sentences for search engines and link previews."),
    accentHeadingField("fallbackHeading", {
      label: "Heading when YouTube can't be reached",
      description: "Shown in place of the videos if YouTube is down.",
    }),
    {
      name: "subscribe",
      type: "group",
      admin: { description: "The subscribe band at the bottom." },
      fields: [
        accentHeadingField("heading", { label: "Heading", description: "The band's heading." }),
        textareaField("text", "The sentence under the heading."),
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal("media-page")] },
};
