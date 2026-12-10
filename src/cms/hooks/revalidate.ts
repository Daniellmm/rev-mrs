import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

/**
 * Every collection and global clears the cache tag named after its slug when it changes
 * (spec §3.3). `expire: 0` makes the editor's next refresh show the change at once.
 * The seed runs outside Next, so it turns this off with `context.disableRevalidate`.
 */
export function clearTag(tag: string, context: { disableRevalidate?: boolean }): void {
  if (context?.disableRevalidate) return;
  revalidateTag(tag, { expire: 0 });
}

export function revalidateCollection(tag: string): {
  afterChange: CollectionAfterChangeHook[];
  afterDelete: CollectionAfterDeleteHook[];
} {
  return {
    afterChange: [
      ({ doc, context }) => {
        clearTag(tag, context);
        return doc;
      },
    ],
    afterDelete: [
      ({ doc, context }) => {
        clearTag(tag, context);
        return doc;
      },
    ],
  };
}

export function revalidateGlobal(tag: string): GlobalAfterChangeHook {
  return ({ doc, context }) => {
    clearTag(tag, context);
    return doc;
  };
}
