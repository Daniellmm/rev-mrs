import { cacheLife } from "next/cache";
import { events } from "@/cms/seed/data/events";
import type { EventItem } from "@/content/types";
import { selectNextEvent } from "./events";

/**
 * Kept apart from content.ts so unit tests never import `next/cache`.
 * Reading the clock inside "use cache" is what Cache Components require.
 */
export async function getNextEvent(): Promise<EventItem | null> {
  "use cache";
  cacheLife("hours");
  return selectNextEvent(events, new Date());
}
