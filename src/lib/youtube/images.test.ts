import { describe, expect, it } from "vitest";
import { fallbackFor, youtubeImage } from "./images";

describe("youtubeImage", () => {
  it("builds the designed thumbnail URL", () => {
    expect(youtubeImage("abc", "thumb")).toBe("https://i.ytimg.com/vi/abc/maxresdefault.jpg");
  });
  it("builds the portrait Short thumbnail URL", () => {
    expect(youtubeImage("abc", "short")).toBe("https://i.ytimg.com/vi/abc/oar2.jpg");
  });
  it("builds a clean frame URL", () => {
    expect(youtubeImage("abc", 2)).toBe("https://i.ytimg.com/vi/abc/maxres2.jpg");
  });
});

describe("fallbackFor", () => {
  it("falls back from a large YouTube image to hqdefault", () => {
    expect(fallbackFor("https://i.ytimg.com/vi/abc/maxres2.jpg")).toBe("https://i.ytimg.com/vi/abc/hqdefault.jpg");
  });
  it("has nothing below hqdefault", () => {
    expect(fallbackFor("https://i.ytimg.com/vi/abc/hqdefault.jpg")).toBeNull();
  });
  it("leaves local images alone", () => {
    expect(fallbackFor("/images/rev/one.jpg")).toBeNull();
  });
});
