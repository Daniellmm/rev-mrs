import { describe, expect, it } from "vitest";
import { teachingHref } from "./teachings";

describe("teachingHref", () => {
  it("book teachings link to their shop page and video series to Media", () => {
    expect(teachingHref({ id: "solitude", kind: "book" })).toBe("/shop/solitude");
    expect(teachingHref({ id: "rooted-in-grace", kind: "video-series" })).toBe("/media");
  });
});
