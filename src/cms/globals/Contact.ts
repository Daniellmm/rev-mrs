import type { GlobalConfig } from "payload";
import { slugify } from "@/lib/cms/text";
import { accentHeadingField } from "@/cms/fields/accentHeading";
import { textareaField, textField } from "@/cms/fields/text";
import { revalidateGlobal } from "@/cms/hooks/revalidate";
import { adminPreview } from "@/lib/cms/preview";
import { autosaveDrafts } from "@/cms/versions";

type Topic = { title?: string | null };

/** Topics are told apart by their titles, so two can't share one. */
const distinctTitles = (value: unknown) => {
  const seen = new Set<string>();
  for (const topic of Array.isArray(value) ? (value as Topic[]) : []) {
    const key = slugify(topic.title ?? "");
    if (key && seen.has(key)) return `Two topics are called ${topic.title}. Give each topic a different title.`;
    seen.add(key);
  }
  return true;
};

/** A page on this site, like /shop. Optional, but a label needs a link and a link needs a label. */
const topicLink = (value: string | null | undefined, { siblingData }: { siblingData: { linkLabel?: string | null } }) => {
  if (!value) return siblingData.linkLabel ? "Add the page the link opens, like /shop." : true;
  return /^\/(?![/\\])/.test(value) || "Use a page on this site, starting with /, like /shop.";
};

export const Contact: GlobalConfig = {
  slug: "contact",
  label: "Contact",
  admin: { preview: adminPreview("contact"), group: "Pages", description: "The Contact page. The email, phone and office come from Site settings." },
  versions: { drafts: autosaveDrafts, max: 20 },
  fields: [
    {
      name: "hero",
      type: "group",
      admin: { description: "The top of the page." },
      fields: [
        textField("label", "The small line above the title."),
        accentHeadingField("title", { label: "Title", description: "The page's title." }),
        textareaField("intro", "The sentence under the title."),
      ],
    },
    {
      name: "defaults",
      type: "group",
      label: "Email and WhatsApp cards",
      admin: { description: "What the Email and WhatsApp cards fill in when someone uses them." },
      fields: [
        textField("emailSubject", "The email's subject.", { label: "Email subject" }),
        textareaField("whatsappMessage", "The message the WhatsApp chat starts with.", { label: "WhatsApp message" }),
      ],
    },
    {
      name: "topics",
      type: "group",
      admin: { description: "The reasons to get in touch." },
      fields: [
        textField("label", "The small line above the heading."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        textareaField("intro", "The sentence under the heading."),
        {
          name: "items",
          type: "array",
          label: "Topics",
          labels: { singular: "Topic", plural: "Topics" },
          validate: distinctTitles,
          admin: { description: "Each topic's Email and WhatsApp links start with its subject and message." },
          fields: [
            textField("title", "Like Prayer requests."),
            textareaField("blurb", "One or two sentences."),
            textField("subject", "The email's subject.", { label: "Email subject" }),
            textareaField("message", "The message the email and WhatsApp chat start with.", { label: "Message" }),
            {
              type: "row",
              fields: [
                textField("linkLabel", "Optional, like Visit the shop.", { label: "Link label", optional: true }),
                {
                  name: "linkHref",
                  type: "text",
                  label: "Link page",
                  validate: topicLink,
                  admin: { description: "Optional, like /shop." },
                },
              ],
            },
          ],
        },
      ],
    },
    {
      name: "visit",
      type: "group",
      admin: { description: "The office section. The address and map come from Site settings." },
      fields: [
        textField("label", "The small line above the heading."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        textareaField("intro", "The sentence under the heading."),
      ],
    },
    {
      name: "follow",
      type: "group",
      admin: { description: "The social links section. The links come from Site settings." },
      fields: [
        textField("label", "The small line above the heading."),
        accentHeadingField("heading", { label: "Heading", description: "The section's heading." }),
        textareaField("intro", "The sentence under the heading."),
      ],
    },
  ],
  hooks: { afterChange: [revalidateGlobal("contact")] },
};
