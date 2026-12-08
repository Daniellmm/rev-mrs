import { describe, expect, it } from "vitest";
import { formatClock, formatDate, formatDuration, formatViews } from "./format";

describe("formatViews", () => {
  it("uses the singular for one view", () => expect(formatViews(1)).toBe("1 view"));
  it("shows small counts in full", () => expect(formatViews(529)).toBe("529 views"));
  it("drops a trailing .0", () => expect(formatViews(1000)).toBe("1K views"));
  it("rounds thousands to one decimal", () => {
    expect(formatViews(1801)).toBe("1.8K views");
    expect(formatViews(2090)).toBe("2.1K views");
  });
  it("shows millions", () => expect(formatViews(1_250_000)).toBe("1.3M views"));
});

describe("formatDate", () => {
  it("formats as day, short month and year", () => expect(formatDate("2026-11-20T17:00:05+00:00")).toBe("20 Nov 2026"));
  it("uses Lagos time (UTC+1)", () => expect(formatDate("2026-11-30T23:30:00+00:00")).toBe("1 Dec 2026"));
  // en-GB in current ICU writes "Sept"; every month keeps a three-letter abbreviation.
  it("abbreviates September to three letters", () => expect(formatDate("2026-09-10T17:00:19+00:00")).toBe("10 Sep 2026"));
});

describe("formatDuration", () => {
  it("shows minutes under an hour", () => expect(formatDuration(2520)).toBe("42 min"));
  it("shows hours and padded minutes", () => expect(formatDuration(3840)).toBe("1 hr 04 min"));
  it("never shows less than a minute", () => expect(formatDuration(45)).toBe("1 min"));
});

describe("formatClock", () => {
  it("shows minutes and seconds", () => expect(formatClock(1574)).toBe("26:14"));
  it("adds hours when needed", () => expect(formatClock(3850)).toBe("1:04:10"));
  it("treats NaN as zero", () => expect(formatClock(Number.NaN)).toBe("0:00"));
});
