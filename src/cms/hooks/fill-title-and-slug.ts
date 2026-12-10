import type { CollectionBeforeValidateHook } from "payload";
import { headingText, slugify } from "@/lib/cms/text";

type Titled = { heading?: string | null; title?: string | null; slug?: string | null };

/**
 * The title is always the heading without its asterisks. The slug is made from the title
 * only while it is empty, so a published page keeps its address unless the editor changes it.
 */
export function fillTitleAndSlug<T extends Titled>(data: T): T {
  const next: Titled = { ...data };
  if (typeof next.heading === "string") next.title = headingText(next.heading).trim();
  if (!next.slug) {
    const made = next.title ? slugify(next.title) : "";
    if (made) next.slug = made;
    // An empty slug is stored as no slug, so incomplete drafts don't clash on the unique index.
    else if (next.slug === "") next.slug = null;
  }
  return next as T;
}

export const fillTitleAndSlugHook: CollectionBeforeValidateHook = ({ data, originalDoc }) => {
  if (!data) return data;
  // A partial update that leaves the slug out keeps the saved one.
  const slug = data.slug === undefined ? originalDoc?.slug : data.slug;
  return fillTitleAndSlug({ ...data, slug });
};
