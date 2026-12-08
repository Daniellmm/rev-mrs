import { describe, expect, it } from "vitest";
import { advanceFrom, formatCounter, stepIndex, wrapIndex } from "./carousel";

describe("wrapIndex", () => {
  it("wraps one step before the start to the last slide", () => {
    expect(wrapIndex(-1, 5)).toBe(4);
  });

  it("wraps one step past the end to the first slide", () => {
    expect(wrapIndex(5, 5)).toBe(0);
  });

  it("leaves an index inside the range unchanged", () => {
    expect(wrapIndex(2, 5)).toBe(2);
  });

  it("wraps indexes more than one full length below zero", () => {
    expect(wrapIndex(-6, 5)).toBe(4);
  });
});

describe("formatCounter", () => {
  it("shows a 1-based, zero-padded position and total", () => {
    expect(formatCounter(0, 5)).toBe("01 / 05");
  });

  it("pads both sides independently", () => {
    expect(formatCounter(4, 12)).toBe("05 / 12");
  });
});

describe("stepIndex", () => {
  it("stays on the first item when stepping back from it", () => {
    expect(stepIndex(0, -1, 15)).toBe(0);
  });

  it("stays on the last item when stepping forward from it", () => {
    expect(stepIndex(14, 1, 15)).toBe(14);
  });

  it("moves one step inside the range", () => {
    expect(stepIndex(3, 1, 15)).toBe(4);
  });

  it("returns 0 for an empty list", () => {
    expect(stepIndex(0, 1, 0)).toBe(0);
  });
});

describe("advanceFrom", () => {
  it("moves to the next slide when still on the slide it was timed for", () => {
    expect(advanceFrom(2, 2, 5)).toBe(3);
  });

  it("wraps from the last slide to the first", () => {
    expect(advanceFrom(4, 4, 5)).toBe(0);
  });

  it("does nothing when the slide has already changed (a second timer for the same slide)", () => {
    expect(advanceFrom(3, 2, 5)).toBe(3);
  });
});
