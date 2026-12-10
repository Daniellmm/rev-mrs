import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { homeContent } from "@/cms/seed/data/home";
import { siteSettings } from "@/cms/seed/data/site";
import { Hero } from "./Hero";

const html = renderToStaticMarkup(
  createElement(Hero, { hero: homeContent.hero, fullName: siteSettings.fullName, nextEvent: null, timeZone: "Africa/Lagos" }),
);
const textOf = (fragment: string) => fragment.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();

describe("Home hero", () => {
  it("has one heading that reads the pastor's full name", () => {
    expect(html.match(/<h1[\s>]/g)).toHaveLength(1);
    const heading = html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? "";
    expect(textOf(heading)).toBe("Rev. Stellamaris Ajetomobi");
  });

  it("hides the outlined copy of the name from screen readers", () => {
    const outline = html.match(/<p[^>]*data-name-outline[^>]*>/)?.[0];
    expect(outline).toBeDefined();
    expect(outline).toContain('aria-hidden="true"');
  });

  it("shows the cut-out portrait", () => {
    expect(html).toContain("hero-cutout.png");
  });
});
