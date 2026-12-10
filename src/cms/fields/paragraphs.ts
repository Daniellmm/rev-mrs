import type { TextareaField } from "payload";
import { nonBlank } from "@/cms/validation";

type Text = { label: string; description: string };

/** Paragraphs typed in one box, read back with `splitParagraphs` (spec §4.4). */
export function paragraphsField(name: string, { label, description }: Text): TextareaField {
  return {
    name,
    type: "textarea",
    label,
    required: true,
    validate: (value) => nonBlank(value),
    admin: { description: `${description} Leave a blank line between paragraphs.`, rows: 8 },
  };
}

/** A list typed one entry per line, read back with `splitLines`. */
export function linesField(name: string, { label, description }: Text): TextareaField {
  return {
    name,
    type: "textarea",
    label,
    admin: { description: `${description} One per line.`, rows: 6 },
  };
}
