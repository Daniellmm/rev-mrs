import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { aboutContent } from "./about";
import { eventProgrammes, events, wordForToday } from "./events";
import { homeContent } from "./home";
import { pageIntros } from "./pages";
import { shopItems } from "./shop";
import { teachings } from "./teachings";
import type { ImageAsset } from "@/content/types";
import { SEED_ASSETS_DIR } from "../seed";

function collectImages(value: unknown, found: ImageAsset[] = []): ImageAsset[] {
  if (Array.isArray(value)) {
    value.forEach((item) => collectImages(item, found));
  } else if (value && typeof value === "object") {
    const record = value as Record<string, unknown>;
    if (typeof record.src === "string" && typeof record.alt === "string") {
      found.push({ src: record.src, alt: record.alt });
    }
    Object.values(record).forEach((child) => collectImages(child, found));
  }
  return found;
}

const images = collectImages([
  homeContent,
  aboutContent,
  teachings,
  events,
  eventProgrammes,
  wordForToday,
  pageIntros,
  shopItems,
]);

describe("content images", () => {
  it("finds images to check", () => {
    expect(images.length).toBeGreaterThan(20);
  });

  it("every referenced image is in the seed's assets", () => {
    const missing = images
      .map((image) => image.src)
      .filter((src) => !fs.existsSync(path.join(process.cwd(), SEED_ASSETS_DIR, src)));
    expect([...new Set(missing)]).toEqual([]);
  });

  it("every image has alt text", () => {
    expect(images.filter((image) => image.alt.trim() === "")).toEqual([]);
  });
});
