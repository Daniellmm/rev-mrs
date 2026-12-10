import type { TextareaField, TextField } from "payload";

type Options = { label?: string; optional?: boolean };

/** A one-line text field with its hint. Required unless `optional`. */
export function textField(name: string, description: string, { label, optional = false }: Options = {}): TextField {
  return { name, type: "text", label, required: !optional, admin: { description } };
}

/** A short block of text with its hint. Required unless `optional`. */
export function textareaField(name: string, description: string, { label, optional = false }: Options = {}): TextareaField {
  return { name, type: "textarea", label, required: !optional, admin: { description, rows: 3 } };
}
