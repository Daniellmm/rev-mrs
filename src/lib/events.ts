import type { EventsMenuData } from "@/components/layout/EventsMenu";
import type { EventItem, EventProgramme, EventsContent, MainNavItem } from "@/content/types";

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

/** What both the desktop mega menu and the mobile drawer show under Events. */
export function eventsMenuData(
  item: MainNavItem,
  content: EventsContent,
  programmes: EventProgramme[],
  next: EventItem | null,
  timeZone: string,
): EventsMenuData {
  return {
    label: item.label,
    href: item.href,
    gatherings: content.menu.gatherings,
    nextLabel: content.menu.next,
    all: content.menu.all,
    programmes: programmes.map(({ slug, title, short, blurb }) => ({ href: programmeHref(slug), title, short, blurb })),
    next: next && {
      href: eventHref(next),
      title: next.title,
      startsAt: next.startsAt,
      date: formatEventDate(next.startsAt, timeZone),
      location: next.location,
      image: next.image,
    },
  };
}
