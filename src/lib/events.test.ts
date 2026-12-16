import { describe, expect, it } from "vitest";
import type { EventItem, EventsContent } from "@/content/types";
import { eventsMenuData, formatEventDate, formatEventRange, groupByMonth, selectNextEvent, upcomingEvents } from "./events";

const ev = (id: string, startsAt: string, endsAt?: string): EventItem => ({
  id,
  ...(endsAt ? { endsAt } : {}),
  title: `Event ${id}`,
  startsAt,
  location: "Lagos",
  description: "An event.",
  image: { src: "/images/placeholders/event-01.jpg", alt: "Event" },
});

describe("selectNextEvent", () => {
  const now = new Date("2027-01-01T00:00:00Z");

  it("returns the earliest upcoming event even when the list is unsorted", () => {
    const events = [ev("b", "2027-05-01T10:00:00+01:00"), ev("a", "2027-03-13T10:00:00+01:00")];
    expect(selectNextEvent(events, now)?.id).toBe("a");
  });

  it("ignores events that have already started", () => {
    const events = [ev("past", "2026-01-01T10:00:00Z"), ev("next", "2027-03-13T10:00:00Z")];
    expect(selectNextEvent(events, now)?.id).toBe("next");
  });

  it("counts an event starting exactly now as upcoming", () => {
    expect(selectNextEvent([ev("now", "2027-01-01T00:00:00Z")], now)?.id).toBe("now");
  });

  it("returns null when every event is in the past", () => {
    expect(selectNextEvent([ev("old", "2026-06-01T10:00:00Z")], now)).toBeNull();
  });

  it("returns null for an empty list", () => {
    expect(selectNextEvent([], now)).toBeNull();
  });

  it("skips events with an invalid start date", () => {
    const events = [ev("bad", "not-a-date"), ev("good", "2027-02-01T10:00:00Z")];
    expect(selectNextEvent(events, now)?.id).toBe("good");
  });
});

describe("formatEventDate", () => {
  it("formats in the given time zone", () => {
    expect(formatEventDate("2027-03-13T10:00:00+01:00", "Africa/Lagos")).toBe("Sat 13 Mar 2027");
  });

  it("rolls over to the next day when the time zone crosses midnight", () => {
    expect(formatEventDate("2027-03-13T23:30:00Z", "Africa/Lagos")).toBe("Sun 14 Mar 2027");
  });
});

describe("upcomingEvents", () => {
  const now = new Date("2027-01-01T00:00:00Z");
  const ids = (events: EventItem[]) => events.map((e) => e.id);

  it("sorts by start", () =>
    expect(ids(upcomingEvents([ev("b", "2027-05-01T10:00:00Z"), ev("a", "2027-03-13T10:00:00Z")], now))).toEqual(["a", "b"]));
  it("drops an event that has started and has no end", () =>
    expect(ids(upcomingEvents([ev("past", "2026-12-31T08:00:00Z"), ev("next", "2027-03-13T10:00:00Z")], now))).toEqual(["next"]));
  it("keeps a gathering over several days until it ends", () =>
    expect(ids(upcomingEvents([ev("retreat", "2026-12-31T08:00:00Z", "2027-01-02T16:00:00Z")], now))).toEqual(["retreat"]));
  it("drops a gathering that has ended", () =>
    expect(upcomingEvents([ev("over", "2026-12-28T08:00:00Z", "2026-12-30T16:00:00Z")], now)).toEqual([]));
  it("skips an invalid start", () =>
    expect(ids(upcomingEvents([ev("bad", "not-a-date"), ev("good", "2027-02-01T10:00:00Z")], now))).toEqual(["good"]));
  it("makes a gathering under way the next event", () =>
    expect(selectNextEvent([ev("later", "2027-03-13T10:00:00Z"), ev("retreat", "2026-12-31T08:00:00Z", "2027-01-02T16:00:00Z")], now)?.id).toBe(
      "retreat",
    ));
});

describe("groupByMonth", () => {
  const tz = "Africa/Lagos";
  it("groups events by month, in order", () => {
    const groups = groupByMonth([ev("a", "2027-03-13T09:00:00Z"), ev("b", "2027-03-27T09:00:00Z"), ev("c", "2027-06-19T08:00:00Z")], tz);
    expect(groups.map((g) => g.key)).toEqual(["2027-03", "2027-06"]);
    expect(groups.map((g) => g.label)).toEqual(["March 2027", "June 2027"]);
    expect(groups.map((g) => g.events.map((e) => e.id))).toEqual([["a", "b"], ["c"]]);
  });
  it("takes the month in the site's time zone", () => expect(groupByMonth([ev("late", "2027-05-31T23:30:00Z")], tz)[0].key).toBe("2027-06"));
});

describe("formatEventRange", () => {
  const tz = "Africa/Lagos";
  it("gives the start time for an event with no end", () => expect(formatEventRange("2027-03-13T09:00:00Z", undefined, tz)).toBe("Sat 13 Mar 2027 · 10:00"));
  it("gives the start time for an event ending the same day", () =>
    expect(formatEventRange("2027-03-13T09:00:00Z", "2027-03-13T15:00:00Z", tz)).toBe("Sat 13 Mar 2027 · 10:00"));
  it("shares the month and year within one month", () =>
    expect(formatEventRange("2027-06-19T08:00:00Z", "2027-06-21T15:00:00Z", tz)).toBe("Sat 19 – Mon 21 Jun 2027"));
  it("names both months across a month", () =>
    expect(formatEventRange("2027-06-30T08:00:00Z", "2027-07-02T15:00:00Z", tz)).toBe("Wed 30 Jun – Fri 2 Jul 2027"));
  it("gives both dates in full across a year", () =>
    expect(formatEventRange("2027-12-31T08:00:00Z", "2028-01-02T15:00:00Z", tz)).toBe("Fri 31 Dec 2027 – Sun 2 Jan 2028"));
});

describe("eventsMenuData", () => {
  const tz = "Africa/Lagos";
  const item = { label: "Events", href: "/events" };
  const content = {
    menu: { upcoming: "Coming up", next: "Next up", all: { label: "See all events", href: "/events" } },
  } as EventsContent;
  const five = ["a", "b", "c", "d", "e"].map((id, i) => ev(id, `2027-0${i + 1}-10T09:00:00Z`));

  it("shows the next event, then up to three after it", () => {
    const menu = eventsMenuData(item, content, five, tz);
    expect(menu.next?.title).toBe("Event a");
    expect(menu.next?.href).toBe("/events");
    expect(menu.upcoming.map((e) => e.title)).toEqual(["Event b", "Event c", "Event d"]);
    expect(menu.upcoming[0].date).toBe(formatEventDate(five[1].startsAt, tz));
    expect(menu.upcomingLabel).toBe("Coming up");
  });
  it("lists nothing after a single event", () => {
    const menu = eventsMenuData(item, content, five.slice(0, 1), tz);
    expect(menu.next).not.toBeNull();
    expect(menu.upcoming).toEqual([]);
  });
  it("has no next event when nothing is coming", () => {
    const menu = eventsMenuData(item, content, [], tz);
    expect(menu.next).toBeNull();
    expect(menu.upcoming).toEqual([]);
  });
});
