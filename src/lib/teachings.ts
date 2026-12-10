import type { Teaching } from "@/content/types";

/** Books open their own shop page; video series go to Media. */
export function teachingHref(item: Pick<Teaching, "id" | "kind">): string {
  return item.kind === "book" ? `/shop/${item.id}` : "/media";
}
