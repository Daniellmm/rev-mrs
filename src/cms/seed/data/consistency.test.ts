import path from "node:path";
import { describe, expect, it } from "vitest";
import type { Book, ImageAsset, RichHeading, ShopItem } from "@/content/types";
import { formatAccentHeading, joinParagraphs, parseAccentHeading, slugify, splitParagraphs } from "@/lib/cms/text";
import { aboutContent } from "./about";
import { collage } from "./collage";
import { contactContent } from "./contact";
import { eventProgrammes, events, eventsContent, wordForToday } from "./events";
import { homeContent } from "./home";
import { audioMessages, mediaPage } from "./media";
import { pageIntros } from "./pages";
import { shopContent, shopItems } from "./shop";
import { siteSettings, socialLinks } from "./site";
import { teachings } from "./teachings";

/** Everything the seed writes into the dashboard. */
const seedData = {
  siteSettings,
  socialLinks,
  homeContent,
  aboutContent,
  collage,
  contactContent,
  eventProgrammes,
  eventsContent,
  events,
  wordForToday,
  pageIntros,
  shopContent,
  shopItems,
  teachings,
  mediaPage,
  audioMessages,
};

function walk(value: unknown, visit: (value: unknown, key?: string) => void, key?: string): void {
  visit(value, key);
  if (Array.isArray(value)) value.forEach((item) => walk(item, visit));
  else if (value && typeof value === "object") for (const [k, v] of Object.entries(value)) walk(v, visit, k);
}

function collect<T>(match: (value: unknown, key?: string) => boolean): T[] {
  const found: T[] = [];
  walk(seedData, (value, key) => {
    if (match(value, key)) found.push(value as T);
  });
  return found;
}

const isRecord = (value: unknown): value is Record<string, unknown> =>
  !!value && typeof value === "object" && !Array.isArray(value);

const isHeadingPart = (value: unknown) =>
  isRecord(value) && typeof value.text === "string" && Object.keys(value).every((k) => k === "text" || k === "accent");

const allHeadings = () =>
  collect<RichHeading>((value) => Array.isArray(value) && value.length > 0 && value.every(isHeadingPart));

const allParagraphLists = () =>
  collect<string[]>((value, key) => (key === "paragraphs" || key === "description") && Array.isArray(value));

const allImages = () =>
  collect<ImageAsset>((value) => isRecord(value) && typeof value.src === "string" && typeof value.alt === "string");

/** Grouped by `key`, the groups holding more than one distinct value. */
function clashes(key: (image: ImageAsset) => string, value: (image: ImageAsset) => string): string[] {
  const groups = new Map<string, Set<string>>();
  for (const image of allImages()) {
    const group = groups.get(key(image)) ?? new Set<string>();
    group.add(value(image));
    groups.set(key(image), group);
  }
  return [...groups].filter(([, values]) => values.size > 1).map(([name]) => name);
}

const pathsWithTwoAlts = () => clashes((image) => image.src, (image) => image.alt);
const duplicateBasenames = () => clashes((image) => path.posix.basename(image.src), (image) => image.src);

const pick = (value: object, keys: string[]) =>
  Object.fromEntries(keys.map((key) => [key, (value as Record<string, unknown>)[key]]));

function shopItem(slug: string): ShopItem {
  const item = shopItems.find((candidate) => candidate.slug === slug);
  if (!item) throw new Error(`No shop item ${slug}`);
  return item;
}

function aboutBook(id: string): Book {
  const book = aboutContent.books.items.find((candidate) => candidate.id === id);
  if (!book) throw new Error(`No About book ${id}`);
  return book;
}

const years = (books: Book[]) => books.map((book) => book.year);

describe("seed data consistency", () => {
  it("Home books and About books say what their shop item says", () => {
    for (const book of aboutContent.books.items) {
      expect(pick(shopItem(book.id), ["title", "blurb", "year"])).toEqual(pick(book, ["title", "blurb", "year"]));
    }
    for (const t of teachings.filter((t) => t.kind === "book")) {
      expect(pick(shopItem(t.id), ["title", "blurb"])).toEqual(pick(t, ["title", "blurb"]));
      expect(t.image).toEqual(aboutBook(t.id).image); // one mockup per book
    }
  });

  it("About books are oldest first", () => expect(years(aboutContent.books.items)).toEqual([2010, 2013, 2016, 2019, 2025]));

  it("ids derive from labels and titles", () => {
    for (const item of shopItems) for (const f of item.formats) expect(f.id).toBe(slugify(f.label));
    for (const topic of contactContent.topics.items) expect(topic.id).toBe(slugify(topic.title));
    for (const t of teachings.filter((t) => t.kind === "video-series")) expect(t.id).toBe(slugify(t.title));
  });

  it("every heading and paragraph list survives the dashboard format", () => {
    expect(allHeadings().length).toBeGreaterThan(20);
    expect(allParagraphLists().length).toBeGreaterThan(10);
    for (const h of allHeadings()) expect(parseAccentHeading(formatAccentHeading(h))).toEqual(h);
    for (const p of allParagraphLists()) expect(splitParagraphs(joinParagraphs(p))).toEqual(p);
  });

  it("each image file has one alt text and a unique file name", () => {
    // the seed uploads each source path once; Payload would rename a clashing file name
    expect(pathsWithTwoAlts()).toEqual([]);
    expect(duplicateBasenames()).toEqual([]);
  });
});
