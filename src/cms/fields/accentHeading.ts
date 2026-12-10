import type { TextField } from "payload";

/** The read-only title that `fillTitleAndSlugHook` fills in from the heading. */
export function titleFromHeadingField(): TextField {
  return {
    name: "title",
    type: "text",
    label: "Title",
    admin: { readOnly: true, description: "Filled in from the heading when you save." },
  };
}
import { type AccentRule, accentHeading } from "@/cms/validation";

/**
 * A heading typed as one line of text, with asterisks around the accent words (spec §4.4).
 * A live preview in the site's fonts shows under the field.
 */
export function accentHeadingField(
  name: string,
  { label, description, accents = "any", optional = false }: { label: string; description: string } & AccentRule,
): TextField {
  const how =
    accents === "exactly-one"
      ? "Put asterisks around the one accent word, like Back to *Bethel* Retreat."
      : "Put asterisks around the accent words, like A voice of *grace*.";
  return {
    name,
    type: "text",
    label,
    required: !optional,
    validate: (value) => accentHeading(value, { accents, optional }),
    admin: {
      description: `${description} ${how}`,
      components: { afterInput: ["/cms/components/AccentHeadingPreview#AccentHeadingPreview"] },
    },
  };
}
