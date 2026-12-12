import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import type { EventItem } from "@/content/types";
import { getCms } from "./cms/client";
import { queryEventDates } from "./cms/queries";
import { selectNextEvent } from "./events";

/**
 * The next event on the calendar. Unlike the getters in content.ts it depends on the clock, so
 * it refreshes hourly as well as when an event date, its programme or an image changes (the card
 * links to the programme's page only while it is published). Reading the clock inside
 * "use cache" is what Cache Components require.
 */
export async function getNextEvent(): Promise<EventItem | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("event-dates", "event-programmes", "images");
  const dates = await queryEventDates(await getCms(), (await draftMode()).isEnabled);
  return selectNextEvent(dates, new Date());
}
