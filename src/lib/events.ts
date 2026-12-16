import type { EventsMenuData } from "@/components/layout/EventsMenu";
import type { EventItem, EventProgramme, EventsContent, MainNavItem } from "@/content/types";

/**
 * Events still to come at `now`, soonest first. A gathering over several days stays listed until
 * it ends; one without an end drops off once it starts. Events with invalid dates are skipped.
 */
export function upcomingEvents(events: EventItem[], now: Date): EventItem[] {
  const nowMs = now.getTime();
  return events
    .filter((event) => {
      const startMs = Date.parse(event.startsAt);
      if (Number.isNaN(startMs)) return false;
      const endMs = event.endsAt ? Date.parse(event.endsAt) : NaN;
      return (Number.isNaN(endMs) ? startMs : endMs) >= nowMs;
    })
    .sort((a, b) => Date.parse(a.startsAt) - Date.parse(b.startsAt));
}

/** The soonest event still to come at `now`, or null. */
export function selectNextEvent(events: EventItem[], now: Date): EventItem | null {
  return upcomingEvents(events, now)[0] ?? null;
}

type DateParts = { weekday: string; day: string; month: string; monthLong: string; monthNumber: string; year: string; time: string };

/** The date's calendar parts in the given IANA time zone. */
function zonedParts(iso: string, timeZone: string): DateParts {
  const date = new Date(iso);
  const pick = (options: Intl.DateTimeFormatOptions) => {
    const parts = new Intl.DateTimeFormat("en-GB", { ...options, timeZone }).formatToParts(date);
    return (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  };
  const short = pick({ weekday: "short", day: "numeric", month: "short", year: "numeric" });
  const numeric = pick({ month: "2-digit" });
  const time = pick({ hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
  return {
    weekday: short("weekday"),
    day: short("day"),
    month: short("month"),
    monthLong: pick({ month: "long" })("month"),
    monthNumber: numeric("month"),
    year: short("year"),
    time: `${time("hour")}:${time("minute")}`,
  };
}

/** Events in months, in the order given, with months taken in the site's time zone. */
export function groupByMonth(events: EventItem[], timeZone: string): { key: string; label: string; events: EventItem[] }[] {
  const groups: { key: string; label: string; events: EventItem[] }[] = [];
  for (const event of events) {
    const parts = zonedParts(event.startsAt, timeZone);
    const key = `${parts.year}-${parts.monthNumber}`;
    const last = groups.at(-1);
    if (last?.key === key) last.events.push(event);
    else groups.push({ key, label: `${parts.monthLong} ${parts.year}`, events: [event] });
  }
  return groups;
}

/**
 * When an event happens, in the site's time zone: "Sat 13 Mar 2027 · 10:00" for one day,
 * "Sat 19 – Mon 21 Jun 2027" within a month, "Wed 30 Jun – Fri 2 Jul 2027" across months,
 * and both dates in full across a year.
 */
export function formatEventRange(startsAt: string, endsAt: string | undefined, timeZone: string): string {
  const start = zonedParts(startsAt, timeZone);
  const end = endsAt ? zonedParts(endsAt, timeZone) : null;
  const full = (p: DateParts) => `${p.weekday} ${p.day} ${p.month} ${p.year}`;
  if (!end || (end.year === start.year && end.month === start.month && end.day === start.day)) return `${full(start)} · ${start.time}`;
  if (end.year !== start.year) return `${full(start)} – ${full(end)}`;
  if (end.month !== start.month) return `${start.weekday} ${start.day} ${start.month} – ${full(end)}`;
  return `${start.weekday} ${start.day} – ${full(end)}`;
}

/** The dates of one programme, in the order given. */
export function programmeEvents(events: EventItem[], slug: string): EventItem[] {
  return events.filter((event) => event.programme === slug);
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
