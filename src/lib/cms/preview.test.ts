import { describe, expect, it } from "vitest";
import { previewPathFor, previewUrl, safeRedirectPath } from "./preview";

const req = "http://localhost:3000/next/preview";

describe("safeRedirectPath", () => {
  it("keeps a path on this site, with its query and hash", () => {
    expect(safeRedirectPath("/shop/solitude", req)).toBe("/shop/solitude");
    expect(safeRedirectPath("/shop?x=1#top", req)).toBe("/shop?x=1#top");
  });

  it("refuses anything that would leave the site, or nothing", () => {
    for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com/x", "javascript:alert(1)", "", null]) {
      expect(safeRedirectPath(bad, req), String(bad)).toBeNull();
    }
  });
});

describe("previewPathFor", () => {
  it("opens an item or programme at its own page", () => {
    expect(previewPathFor("shop-items", { slug: "solitude" })).toBe("/shop/solitude");
    expect(previewPathFor("event-programmes", { slug: "a-night-of-worship" })).toBe("/events/a-night-of-worship");
  });

  it("opens an item without a slug yet at its list", () => {
    expect(previewPathFor("shop-items", { slug: null })).toBe("/shop");
    expect(previewPathFor("event-programmes")).toBe("/events");
  });

  it("opens each page, and the page that shows each kind of document", () => {
    expect(previewPathFor("events-page")).toBe("/events");
    expect(previewPathFor("home")).toBe("/");
    expect(previewPathFor("site-settings")).toBe("/");
    expect(previewPathFor("word-for-today")).toBe("/");
    expect(previewPathFor("event-dates")).toBe("/");
    expect(previewPathFor("about")).toBe("/about");
    expect(previewPathFor("contact")).toBe("/contact");
    expect(previewPathFor("shop-page")).toBe("/shop");
    expect(previewPathFor("media-page")).toBe("/media");
    expect(previewPathFor("video-edits")).toBe("/media");
    expect(previewPathFor("audio-messages")).toBe("/media");
  });
});

it("builds the preview link the dashboard opens", () => expect(previewUrl("/shop/solitude")).toBe("/next/preview?path=%2Fshop%2Fsolitude"));
