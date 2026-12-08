import { describe, expect, it } from "vitest";
import { formatCounter, wrapIndex } from "./carousel";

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
