// Full-page screenshots of every public page at a phone and a desktop width.
// Usage: node scripts/screenshots.mjs --base-url http://localhost:3200 --out .screenshots/baseline
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { parseArgs } from "node:util";
import puppeteer from "puppeteer";

const PAGES = [
  ["home", "/"],
  ["about", "/about"],
  ["media", "/media"],
  ["shop", "/shop"],
  ["shop-book", "/shop/raising-a-balanced-child"],
  ["shop-course", "/shop/school-of-prayer"],
  ["events", "/events"],
  ["programme", "/events/back-to-bethel-retreat"],
  ["contact", "/contact"],
  ["404", "/no-such-page"],
  ["shop-404", "/shop/no-such-item"],
];

const VIEWPORTS = [
  { width: 390, height: 844, deviceScaleFactor: 1 },
  { width: 1440, height: 900, deviceScaleFactor: 1 },
];

// Map tiles change from load to load, and a blinking caret would too.
const STABILISE_CSS = "iframe{visibility:hidden!important} *{caret-color:transparent!important}";

const { values } = parseArgs({
  options: { "base-url": { type: "string" }, out: { type: "string" } },
});
const baseUrl = values["base-url"];
const outDir = values.out;
if (!baseUrl || !outDir) {
  console.error("Usage: node scripts/screenshots.mjs --base-url <url> --out <dir>");
  process.exit(2);
}

async function settle(page, viewportHeight) {
  // Lazy images in sideways rails never come near the viewport, so load every image now.
  await page.evaluate(() => {
    for (const img of document.images) img.loading = "eager";
  });
  // Step down the page one screen at a time so scroll-driven content settles, then go back to the top.
  const total = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < total; y += viewportHeight) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await new Promise((resolve) => setTimeout(resolve, 150));
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.evaluate(() => document.fonts.ready);
  // The image optimiser makes each size on first request, which can be slow on a cold server.
  await page.waitForFunction(() => [...document.images].every((img) => img.complete), {
    timeout: 120_000,
  });
  // `complete` can be true before the image is decoded, which paints it half-drawn. Wait for the
  // decodes, then two frames so they reach the screen.
  await page.evaluate(async () => {
    await Promise.all([...document.images].map((img) => img.decode().catch(() => {})));
    await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}

// Under load, Chrome can take a full-page shot before it has drawn every layer below the fold
// (3D-transformed covers came out blank or half-drawn). Shoot until two shots in a row match.
async function settledScreenshot(page, attempts = 6) {
  let previous = Buffer.from(await page.screenshot({ fullPage: true }));
  for (let i = 1; i < attempts; i++) {
    await new Promise((resolve) => setTimeout(resolve, 500));
    const next = Buffer.from(await page.screenshot({ fullPage: true }));
    if (next.equals(previous)) return next;
    previous = next;
  }
  throw new Error(`${page.url()}: screenshots never settled after ${attempts} tries`);
}

async function capture(browser, name, route, viewport) {
  const context = await browser.createBrowserContext();
  try {
    const page = await context.newPage();
    await page.setViewport(viewport);
    await page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }]);
    await page.goto(new URL(route, baseUrl).href, { waitUntil: "networkidle2", timeout: 60_000 });
    await page.addStyleTag({ content: STABILISE_CSS });
    await settle(page, viewport.height);
    const file = path.join(outDir, `${name}@${viewport.width}.png`);
    await writeFile(file, await settledScreenshot(page));
    return file;
  } finally {
    await context.close();
  }
}

await mkdir(outDir, { recursive: true });
const browser = await puppeteer.launch();
try {
  for (const [name, route] of PAGES) {
    for (const viewport of VIEWPORTS) {
      console.log(await capture(browser, name, route, viewport));
    }
  }
} finally {
  await browser.close();
}
