import { describe, expect, it } from "vitest";
import { getShopItem } from "@/lib/content";
import { aboutContent } from "./about";
import { shopContent, shopItems } from "./shop";
import { teachings } from "./teachings";

const slugs = shopItems.map((item) => item.slug);

describe("shop catalogue", () => {
  it("slugs are unique and URL-safe", () => {
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  });

  it("every item has a format, every format a buy option, format ids are unique per item", () => {
    for (const item of shopItems) {
      expect(item.formats.length, item.slug).toBeGreaterThan(0);
      const ids = item.formats.map((format) => format.id);
      expect(new Set(ids).size, item.slug).toBe(ids.length);
      for (const format of item.formats) expect(format.buy.length, `${item.slug} ${format.id}`).toBeGreaterThan(0);
    }
  });

  it("every store option has a non-empty href", () => {
    const stores = shopItems.flatMap((item) => item.formats.flatMap((format) => format.buy));
    for (const option of stores) if (option.kind === "store") expect(option.href.trim()).not.toBe("");
  });

  it("courses and series have meta", () => {
    for (const item of shopItems.filter((i) => i.kind !== "book")) expect(item.meta?.trim(), item.slug).toBeTruthy();
  });

  it("each heading spells the title and has an accent", () => {
    for (const item of shopItems) {
      expect(item.heading.map((part) => part.text).join("")).toBe(item.title);
      expect(item.heading.some((part) => part.accent), item.slug).toBe(true);
    }
  });

  it("the featured slug exists", () => expect(slugs).toContain(shopContent.featured.slug));

  it("every About book and Home book card has a shop item", () => {
    for (const book of aboutContent.books.items) expect(slugs).toContain(book.id);
    for (const teaching of teachings.filter((t) => t.kind === "book")) expect(slugs).toContain(teaching.id);
  });

  // Not books: they're real, and their chapters and excerpts wait for the client's text.
  it("courses and series each have an item with contents and an excerpt", () => {
    for (const kind of ["course", "series"] as const) {
      expect(shopItems.some((item) => item.kind === kind && item.contents?.length && item.excerpt), kind).toBe(true);
    }
  });

  it("the catalogue has 5 books, 2 courses and 2 series", () => {
    const count = (kind: string) => shopItems.filter((item) => item.kind === kind).length;
    expect([count("book"), count("course"), count("series")]).toEqual([5, 2, 2]);
  });

  it("getShopItem returns undefined for an unknown slug", async () => {
    expect(await getShopItem("nope")).toBeUndefined();
  });
});
