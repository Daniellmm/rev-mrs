import type { UploadField } from "payload";
import { exactCount } from "@/cms/validation";

type Text = { label: string; description: string };

/** One picture from the Images library. */
export function imageField(name: string, { label, description, optional = false }: Text & { optional?: boolean }): UploadField {
  return {
    name,
    type: "upload",
    relationTo: "images",
    label,
    required: !optional,
    admin: { description },
  };
}

/** A fixed number of pictures, in order, for layouts built around that number. */
export function imagesField(name: string, { label, description, count }: Text & { count: number }): UploadField {
  return {
    name,
    type: "upload",
    relationTo: "images",
    hasMany: true,
    label,
    required: true,
    validate: (value) => exactCount(count)(Array.isArray(value) ? value : value == null ? [] : [value]),
    admin: { description: `${description} Pick exactly ${count}, in the order they appear.` },
  };
}
