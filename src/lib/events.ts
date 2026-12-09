import type { EventItem } from "@/content/types";

/** The earliest event starting at or after `now`, or null. Events with invalid dates are skipped. */
export function selectNextEvent(events: EventItem[], now: Date): EventItem | null {
  const nowMs = now.getTime();
  let next: EventItem | null = null;
  let nextMs = Infinity;

  for (const event of events) {
    const startMs = Date.parse(event.startsAt);
    if (Number.isNaN(startMs) || startMs < nowMs) continue;
    if (startMs < nextMs) {
      next = event;
      nextMs = startMs;
    }
  }

  return next;
}

/** "Sat 13 Mar 2027", in the given IANA time zone. */
export function formatEventDate(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone,
  }).formatToParts(new Date(iso));

  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${get("weekday")} ${get("day")} ${get("month")} ${get("year")}`;
}

/** The page of the programme with this slug. */
export function programmeHref(slug: string): string {
  return `/events/${slug}`;
}

/** Where a card for this event goes: its programme's page, or the Events page. */
export function eventHref(event: EventItem): string {
  return event.programme ? programmeHref(event.programme) : "/events";
}
