import { describe, expect, it } from "vitest";
import { aboutContent } from "./about";
import { contactContent } from "./contact";
import { eventProgrammes, events, eventsContent } from "./events";
import { homeContent } from "./home";
import { siteSettings, socialLinks } from "./site";
import { teachings } from "./teachings";

describe("seed data", () => {
  it("site settings expose the six pages and the wordmark", () => {
    expect(siteSettings.nav.map((item) => item.href)).toEqual(["/", "/about", "/media", "/shop", "/events", "/contact"]);
    expect(siteSettings.wordmark).toEqual({ caps: "REV.", accent: "Stella" });
  });

  it("site settings carry the pastor's full name for the home hero", () => {
    expect(siteSettings.fullName).toEqual({ title: "Rev.", first: "Stellamaris", last: "Ajetomobi" });
  });

  it("teachings are six items with known kinds and alt text", () => {
    expect(teachings).toHaveLength(6);
    for (const item of teachings) {
      expect(["video-series", "book"]).toContain(item.kind);
      expect(item.image.alt.trim()).not.toBe("");
    }
  });

  it("home content has four stats, six social collage images and the accented Teachings heading", () => {
    expect(homeContent.meet.stats).toHaveLength(4);
    expect(homeContent.social.collage).toHaveLength(6);
    const accents = homeContent.teachings.heading.filter((part) => part.accent);
    expect(accents).toEqual([{ text: "Word", accent: true }]);
  });

  it("about content has sorted milestones, five books and an eight-image collage", () => {
    const years = aboutContent.journey.milestones.map((m) => m.year);
    expect(years.length).toBeGreaterThanOrEqual(5);
    expect(years.length).toBeLessThanOrEqual(6);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    expect(aboutContent.books.items).toHaveLength(5);
    expect(aboutContent.hero.collage).toHaveLength(8);
  });

  it("social links cover the five platforms, each a real https URL", () => {
    expect(socialLinks.map((l) => l.platform)).toEqual(["instagram", "youtube", "facebook", "x", "tiktok"]);
    for (const link of socialLinks) expect(() => new URL(link.href)).not.toThrow();
    expect(socialLinks.every((l) => l.href.startsWith("https://") && !/\s/.test(l.href))).toBe(true);
  });

  it("the Events nav item opens the events menu and no other item does", () => {
    expect(siteSettings.nav.filter((item) => item.menu).map((item) => [item.href, item.menu])).toEqual([
      ["/events", "events"],
    ]);
  });

  it("event programmes start with Back to Bethel Retreat and have unique, URL-safe slugs", () => {
    expect(eventProgrammes[0]).toMatchObject({ slug: "back-to-bethel-retreat", title: "Back to Bethel Retreat", short: "BBR" });
    const slugs = eventProgrammes.map((p) => p.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it("each programme's heading spells its title, with one accent part", () => {
    for (const programme of eventProgrammes) {
      expect(programme.heading.map((part) => part.text).join("")).toBe(programme.title);
      expect(programme.heading.filter((part) => part.accent)).toHaveLength(1);
      expect(programme.blurb.trim()).not.toBe("");
    }
  });

  it("every event's programme is a known programme", () => {
    const slugs = eventProgrammes.map((p) => p.slug);
    for (const event of events) if (event.programme) expect(slugs).toContain(event.programme);
  });

  it("the events menu and programme pages link back to the Events page", () => {
    expect(eventsContent.menu.all.href).toBe("/events");
    expect(eventsContent.programmePage.cta.href).toBe("/events");
  });

  it("contact topics have unique ids and a subject and message for the links they prefill", () => {
    const { topics } = contactContent;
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
