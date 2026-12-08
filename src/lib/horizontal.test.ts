import { describe, expect, it } from "vitest";
import { scrollForItem } from "./horizontal";

// A pinned row: page scroll start..end slides the track 0..distance px to the left.
const row = { viewportWidth: 1400, distance: 2000, start: 500, end: 2500 };

describe("scrollForItem", () => {
  it("centres an item in the middle of the track", () => {
    // centred track offset = 1000 - (1400 - 400) / 2 = 500 → a quarter of the way along
    expect(scrollForItem({ ...row, itemLeft: 1000, itemWidth: 400 })).toBe(1000);
  });

  it("stays at the pin start for the first item", () => {
    expect(scrollForItem({ ...row, itemLeft: 40, itemWidth: 400 })).toBe(500);
  });

  it("stops at the pin end for the last item", () => {
    expect(scrollForItem({ ...row, itemLeft: 3000, itemWidth: 400 })).toBe(2500);
  });

  it("returns the start when the track does not overflow", () => {
    expect(scrollForItem({ ...row, distance: 0, itemLeft: 600, itemWidth: 400 })).toBe(500);
  });
});
