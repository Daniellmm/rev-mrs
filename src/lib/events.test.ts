import { describe, expect, it } from "vitest";
import type { EventItem } from "@/content/types";
import { eventHref, formatEventDate, programmeHref, selectNextEvent } from "./events";

const ev = (id: string, startsAt: string): EventItem => ({
  id,
  title: `Event ${id}`,
  startsAt,
  location: "Lagos",
  image: { src: "/images/placeholders/event-01.jpg", alt: "Event" },
  registration: "none",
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

describe("event links", () => {
  it("a programme's page lives under /events", () => {
    expect(programmeHref("back-to-bethel-retreat")).toBe("/events/back-to-bethel-retreat");
  });

  it("an event links to its programme's page", () => {
    expect(eventHref({ ...ev("a", "2027-03-13T10:00:00Z"), programme: "a-night-of-worship" })).toBe(
      "/events/a-night-of-worship",
    );
  });

  it("an event without a programme links to the Events page", () => {
    expect(eventHref(ev("a", "2027-03-13T10:00:00Z"))).toBe("/events");
  });
});
