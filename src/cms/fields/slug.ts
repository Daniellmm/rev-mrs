import type { TextField } from "payload";
import { slugFormat } from "@/cms/validation";

/**
 * The URL slug. `fillTitleAndSlugHook` fills it from the title, and keeps it in step with the
 * title until the first Publish, so while the editor is typing an empty slug is allowed; the
 * save itself always checks it.
 */
export function slugField(): TextField {
  return {
    name: "slug",
    type: "text",
    label: "URL slug",
    unique: true,
    index: true,
    validate: (value, { event }) => (event === "onChange" && !value ? true : slugFormat(value)),
    admin: { position: "sidebar", description: "Part of the page's address. Changing it changes the address." },
  };
}
