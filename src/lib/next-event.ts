import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import type { EventItem } from "@/content/types";
import { getCms } from "./cms/client";
import { queryEventDates } from "./cms/queries";
import { selectNextEvent } from "./events";

/**
 * The next event on the calendar. Unlike the getters in content.ts it depends on the clock, so
 * it refreshes hourly as well as when an event date or image changes. Reading the clock inside
 * "use cache" is what Cache Components require.
 */
export async function getNextEvent(): Promise<EventItem | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("event-dates", "images");
  const dates = await queryEventDates(await getCms(), (await draftMode()).isEnabled);
  return selectNextEvent(dates, new Date());
}
