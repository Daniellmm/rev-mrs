import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import type { EventItem } from "@/content/types";
import { getCms } from "./cms/client";
import { queryEventDates } from "./cms/queries";
import { upcomingEvents } from "./events";

/**
 * Every event date still to come, soonest first. Unlike the getters in content.ts it depends on
 * the clock, so it refreshes hourly as well as when an event date, its programme or an image
 * changes (cards link to a programme's page only while it is published). Reading the clock inside
 * "use cache" is what Cache Components require.
 */
export async function getUpcomingEvents(): Promise<EventItem[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("event-dates", "event-programmes", "images");
  const dates = await queryEventDates(await getCms(), (await draftMode()).isEnabled);
  return upcomingEvents(dates, new Date());
}

/** The next event on the calendar: the one the Home hero and the Events menu show. */
export async function getNextEvent(): Promise<EventItem | null> {
  return (await getUpcomingEvents())[0] ?? null;
}
