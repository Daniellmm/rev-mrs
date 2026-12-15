import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import { siteSettings, socialLinks } from "@/cms/seed/data/site";

vi.mock("@/lib/content", () => ({
  getSiteSettings: async () => siteSettings,
  getSocialLinks: async () => socialLinks,
}));
// A visitor: no Draft Mode, so no live preview documents.
vi.mock("@/lib/live-content", () => ({ getLiveGlobal: async () => null }));

const { Footer } = await import("./Footer");
const html = renderToStaticMarkup(await Footer());

describe("the footer", () => {
  it("has a quiet Staff login link to the dashboard", () => {
    const link = html.match(/<a[^>]*>Staff login<\/a>/)?.[0];
    expect(link).toBeDefined();
    expect(link).toContain('href="/admin"');
  });
});
