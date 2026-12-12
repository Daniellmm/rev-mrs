import type { Browser } from "puppeteer";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { baseUrl, browserLogin, openBrowser } from "./helpers";

/**
 * The dashboard on a phone. Payload's side-by-side preview needs a wide screen: at tablet width
 * and below it would squeeze the form into a sliver, so there the form keeps the whole width and
 * Preview opens the page in a new tab. Reads only; changes nothing.
 */
describe("the dashboard on a phone", () => {
  let browser: Browser;

  beforeAll(async () => {
    browser = await openBrowser();
  });

  afterAll(async () => {
    await browser?.close();
  });

  it("gives the form the whole width, without the page beside it", async () => {
    const page = await (await browser.createBrowserContext()).newPage();
    await page.setViewport({ width: 390, height: 844, isMobile: true, hasTouch: true });
    await browserLogin(page);
    await page.goto(`${baseUrl}/admin/globals/home`, { waitUntil: "load" });
    await page.waitForSelector("#field-hero__tagline");
    await page.waitForSelector(".live-preview-toggler");
    // The form is briefly drawn at no width while the dashboard starts; measure it once settled.
    const settled = Date.now() + 10_000;
    const fieldWidth = () => page.$eval("#field-hero__tagline", (el) => el.getBoundingClientRect().width);
    while ((await fieldWidth()) <= 300 && Date.now() < settled) await new Promise((resolve) => setTimeout(resolve, 250));

    const layout = await page.evaluate(() => {
      const shown = (selector: string) => {
        const el = document.querySelector(selector);
        return el !== null && getComputedStyle(el).display !== "none";
      };
      return {
        sideways: document.documentElement.scrollWidth - window.innerWidth,
        field: Math.round(document.querySelector("#field-hero__tagline")!.getBoundingClientRect().width),
        preview: shown(".live-preview-window"),
        toggle: shown(".live-preview-toggler"),
        previewButton: shown("#preview-button"),
      };
    });
    expect(layout).toEqual({ sideways: 0, field: expect.any(Number), preview: false, toggle: false, previewButton: true });
    expect(layout.field).toBeGreaterThan(300);
  });
});
