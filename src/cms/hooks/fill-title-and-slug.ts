import type { CollectionBeforeValidateHook, CollectionSlug, PayloadRequest } from "payload";
import { headingText, slugify } from "@/lib/cms/text";

type Titled = { heading?: string | null; title?: string | null; slug?: string | null };

/**
 * The title is always the heading without its asterisks. The slug is made from the title
 * only while it is empty, so a published page keeps its address unless the editor changes it
 * (the hook below also remakes it while a never-published draft's heading is being typed).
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

/**
 * Autosave saves while the heading is still being typed, so until the first Publish the slug
 * follows the heading, unless the editor typed their own. Drafts never touch the document's
 * own row, so its status there says whether it was ever published.
 */
async function followsHeading(
  slug: unknown,
  originalDoc: (Titled & { id?: number | string; _status?: string | null }) | undefined,
  collection: string,
  req: PayloadRequest,
): Promise<boolean> {
  if (!originalDoc?.slug || slug !== originalDoc.slug) return false;
  if (slug !== slugify(originalDoc.title ?? "")) return false;
  if (originalDoc._status === "published") return false;
  const { totalDocs } = await req.payload.count({
    collection: collection as CollectionSlug,
    where: { and: [{ id: { equals: originalDoc.id } }, { _status: { equals: "published" } }] },
    overrideAccess: true,
    req,
  });
  return totalDocs === 0;
}

export const fillTitleAndSlugHook: CollectionBeforeValidateHook = async ({ data, originalDoc, collection, req }) => {
  if (!data) return data;
  // A partial update that leaves the slug out keeps the saved one.
  const slug = data.slug === undefined ? originalDoc?.slug : data.slug;
  const remake = await followsHeading(slug, originalDoc, collection?.slug, req);
  return fillTitleAndSlug({ ...data, slug: remake ? null : slug });
};
