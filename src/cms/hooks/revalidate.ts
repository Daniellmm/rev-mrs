import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

/**
 * Every collection and global clears the cache tag named after its slug when it changes
 * (spec §3.3). `expire: 0` makes the editor's next refresh show the change at once.
 * The seed runs outside Next, so it turns this off with `context.disableRevalidate`.
 * An autosave (Payload sends `?autosave=true`) only changes a draft, which visitors never see,
 * so it leaves the cache alone; Publish clears it (live preview spec §3.3). So does a new
 * draft: with autosave, opening Create New makes one while the dashboard page draws, and Next
 * refuses revalidateTag during a render.
 */
export function clearTag(tag: string, context: { disableRevalidate?: boolean }, req?: { searchParams?: URLSearchParams }): void {
  if (context?.disableRevalidate) return;
  if (req?.searchParams?.get("autosave") === "true") return;
  revalidateTag(tag, { expire: 0 });
}

export function revalidateCollection(tag: string): {
  afterChange: CollectionAfterChangeHook[];
  afterDelete: CollectionAfterDeleteHook[];
} {
  return {
    afterChange: [
      ({ doc, context, req, operation }) => {
        if (operation === "create" && doc?._status === "draft") return doc;
        clearTag(tag, context, req);
        return doc;
      },
    ],
    afterDelete: [
      ({ doc, context, req }) => {
        clearTag(tag, context, req);
        return doc;
      },
    ],
  };
}

export function revalidateGlobal(tag: string): GlobalAfterChangeHook {
  return ({ doc, context, req }) => {
    clearTag(tag, context, req);
    return doc;
  };
}
