import { describe, expect, it } from "vitest";
import { teachingHref } from "@/content/teachings";
import { events } from "@/content/events";
import {
  getAboutContent,
  getContactContent,
  getEventProgramme,
  getEventProgrammes,
  getEventsContent,
  getHomeContent,
  getSiteSettings,
  getSocialLinks,
  getTeachings,
} from "./content";

describe("content getters", () => {
  it("site settings expose the six pages and the wordmark", async () => {
    const site = await getSiteSettings();
    expect(site.nav.map((item) => item.href)).toEqual(["/", "/about", "/media", "/shop", "/events", "/contact"]);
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

  it("the Events nav item opens the events menu and no other item does", async () => {
    const site = await getSiteSettings();
    expect(site.nav.filter((item) => item.menu).map((item) => [item.href, item.menu])).toEqual([
      ["/events", "events"],
    ]);
  });

  it("event programmes start with Back to Bethel Retreat and have unique, URL-safe slugs", async () => {
    const programmes = await getEventProgrammes();
    expect(programmes[0]).toMatchObject({ slug: "back-to-bethel-retreat", title: "Back to Bethel Retreat", short: "BBR" });
    const slugs = programmes.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("each programme's heading spells its title, with one accent part", async () => {
    for (const programme of await getEventProgrammes()) {
      expect(programme.heading.map((part) => part.text).join("")).toBe(programme.title);
      expect(programme.heading.filter((part) => part.accent)).toHaveLength(1);
      expect(programme.blurb.trim()).not.toBe("");
    }
  });

  it("every event's programme is a known programme", async () => {
    const slugs = (await getEventProgrammes()).map((p) => p.slug);
    for (const event of events) if (event.programme) expect(slugs).toContain(event.programme);
  });

  it("a programme is found by its slug, and an unknown slug gives undefined", async () => {
    expect((await getEventProgramme("back-to-bethel-retreat"))?.short).toBe("BBR");
    expect(await getEventProgramme("no-such-gathering")).toBeUndefined();
  });

  it("the events menu and programme pages link back to the Events page", async () => {
    const content = await getEventsContent();
    expect(content.menu.all.href).toBe("/events");
    expect(content.programmePage.cta.href).toBe("/events");
  });

  it("contact topics have unique ids and a subject and message for the links they prefill", async () => {
    const { topics } = await getContactContent();
    const ids = topics.items.map((topic) => topic.id);
    expect(ids.length).toBeGreaterThan(0);
    expect(new Set(ids).size).toBe(ids.length);
    for (const topic of topics.items) {
      expect(topic.subject.trim()).not.toBe("");
      expect(topic.message.trim()).not.toBe("");
      if (topic.link) expect(topic.link.href).toMatch(/^\//);
    }
  });
});
