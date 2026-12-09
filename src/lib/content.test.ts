import { describe, expect, it } from "vitest";
import { teachingHref } from "@/content/teachings";
import {
  getAboutContent,
  getHomeContent,
  getSiteSettings,
  getSocialLinks,
  getTeachings,
} from "./content";

describe("content getters", () => {
  it("site settings expose the five pages and the wordmark", async () => {
    const site = await getSiteSettings();
    expect(site.nav.map((item) => item.href)).toEqual(["/", "/about", "/media", "/shop", "/events"]);
    expect(site.wordmark).toEqual({ caps: "REV.", accent: "Stella" });
  });

  it("site settings carry the pastor's full name for the home hero", async () => {
    const site = await getSiteSettings();
    expect(site.fullName).toEqual({ title: "Rev.", first: "Stellamaris", last: "Ajetomobi" });
  });

  it("teachings are six items with known kinds and alt text", async () => {
    const teachings = await getTeachings();
    expect(teachings).toHaveLength(6);
    for (const item of teachings) {
      expect(["video-series", "book"]).toContain(item.kind);
      expect(item.image.alt.trim()).not.toBe("");
    }
  });

  it("book teachings link to their shop page and video series to Media", () => {
    expect(teachingHref({ id: "the-praying-woman", kind: "book" })).toBe("/shop/the-praying-woman");
    expect(teachingHref({ id: "rooted-in-grace", kind: "video-series" })).toBe("/media");
  });

  it("home content has four stats, six social collage images and the accented Teachings heading", async () => {
    const home = await getHomeContent();
    expect(home.meet.stats).toHaveLength(4);
    expect(home.social.collage).toHaveLength(6);
    const accents = home.teachings.heading.filter((part) => part.accent);
    expect(accents).toEqual([{ text: "Word", accent: true }]);
  });

  it("about content has sorted milestones, five books and an eight-image collage", async () => {
    const about = await getAboutContent();
    const years = about.journey.milestones.map((m) => m.year);
    expect(years.length).toBeGreaterThanOrEqual(5);
    expect(years.length).toBeLessThanOrEqual(6);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(about.books.items).toHaveLength(5);
    expect(about.hero.collage).toHaveLength(8);
  });

  it("social links cover the five platforms, each a real https URL", async () => {
    const links = await getSocialLinks();
    expect(links.map((l) => l.platform)).toEqual(["instagram", "youtube", "facebook", "x", "tiktok"]);
    for (const link of links) expect(() => new URL(link.href)).not.toThrow();
    expect(links.every((l) => l.href.startsWith("https://") && !/\s/.test(l.href))).toBe(true);
  });
});
