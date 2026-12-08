import { describe, expect, it } from "vitest";
import { REVEAL_START, splitAria, startsInView } from "./motion";

describe("REVEAL_START", () => {
  // Content near the end of a short page (the footer wordmark at 768px) can never
  // scroll up to the 85% line; clamp() caps the start at the maximum scroll so it
  // still reveals when the visitor reaches the bottom.
  it("is clamped so elements at the bottom of the page still reveal", () => {
    expect(REVEAL_START).toBe("clamp(top 85%)");
  });
});

describe("splitAria", () => {
  // SplitText's "auto" mode sets aria-label on the split element, which ARIA only
  // allows on elements with a role (headings), not on a plain <p> or <div>.
  it("labels headings so screen readers hear the whole text", () => {
    expect(splitAria("H1")).toBe("auto");
    expect(splitAria("H2")).toBe("auto");
    expect(splitAria("H6")).toBe("auto");
  });

  it("leaves paragraphs and other elements unlabelled", () => {
    expect(splitAria("P")).toBe("none");
    expect(splitAria("DIV")).toBe("none");
    expect(splitAria("HR")).toBe("none");
  });
});

describe("startsInView", () => {
  // clamp() pins the start of anything already in view on load to scroll 0, where the trigger
  // never fires until the visitor scrolls. Those reveals must play straight away instead.
  it("is true for an element whose top is above the 85% line", () => {
    expect(startsInView(500, 900)).toBe(true);
  });
  it("is false for an element at or below the 85% line", () => {
    expect(startsInView(765, 900)).toBe(false);
    expect(startsInView(2000, 900)).toBe(false);
  });
});
