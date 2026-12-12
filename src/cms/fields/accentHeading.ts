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
 * Live Preview shows it in the site's fonts. It has no preview of its own under the field: a
 * field component would ride on every form-state reply and can blank the whole dashboard.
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
    admin: { description: `${description} ${how}` },
  };
}
