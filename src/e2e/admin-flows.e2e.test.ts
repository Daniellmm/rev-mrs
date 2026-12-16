import type { Browser, Frame, Page } from "puppeteer";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { pageErrorUi } from "@/content/ui";
import type * as P from "@/payload-types";
import { apiLogin, baseUrl, browserLogin, openBrowser } from "./helpers";

/**
 * The editing flows of spec §11, run in a browser against the test-database server. Each
 * flow puts back what it changed: afterAll restores the Home heading and deletes whatever
 * the flows created.
 */
const stamp = String(Date.now());
const startedAt = new Date().toISOString();
const IMAGE = "src/cms/seed/assets/images/placeholders/about-collage-02.jpg";
const UI_FLOW = 180_000;

let token: string;
let browser: Browser;
let originalHome: P.Home;
let originalAbout: P.About | undefined;
let itemId: number | undefined;
let editorId: number | undefined;
let worship: Pick<P.EventDate, "id" | "link" | "linkKind"> | undefined;

async function api<T>(path: string, method = "GET", body?: unknown, as = token): Promise<T> {
  const res = await fetch(baseUrl + path, {
    method,
    headers: { Authorization: `JWT ${as}`, "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const json = (await res.json()) as T & { errors?: unknown };
  if (!res.ok) throw new Error(`${method} ${path} failed with ${res.status}: ${JSON.stringify(json.errors ?? json)}`);
  return json;
}

const count = async (collection: string) =>
  (await api<{ totalDocs: number }>(`/api/${collection}?limit=1&depth=0&draft=true`)).totalDocs;

/** Published documents only: with autosave, opening Create New already makes a draft. */
const countPublished = async (collection: string) =>
  (await api<{ totalDocs: number }>(`/api/${collection}?limit=1&depth=0&where[_status][equals]=published`)).totalDocs;

/** The page's text, without the markup that splits accent words from the rest. */
const textOf = (page: Page, selector: string) => page.$eval(selector, (el) => (el.textContent ?? "").replace(/\s+/g, " "));
const plainText = (html: string) => html.replace(/<[^>]+>/g, "").replace(/\s+/g, " ");

async function newPage(loggedIn: boolean): Promise<Page> {
  const page = await (await browser.createBrowserContext()).newPage();
  await page.setViewport({ width: 1440, height: 900 });
  if (loggedIn) await browserLogin(page);
  return page;
}

/** Selects all of a field's text and types over it, as an editor would. */
async function typeInto(page: Page, selector: string, value: string): Promise<void> {
  await page.waitForSelector(selector);
  await page.$eval(selector, (el) => {
    const input = el as HTMLInputElement;
    input.focus();
    if (input.value) input.select();
  });
  await page.keyboard.type(value);
}

/** Picks an option in one of the dashboard's select fields. */
async function choose(page: Page, field: string, label: string): Promise<void> {
  await page.click(`#field-${field} .rs__control`);
  await page.waitForSelector(".rs__option");
  const options = await page.$$(".rs__option");
  for (const option of options) {
    if ((await option.evaluate((el) => el.textContent?.trim())) === label) return option.click();
  }
  throw new Error(`No option ${label} in ${field}.`);
}

/** Clicks a save button and waits for the dashboard's request to succeed. */
async function submit(page: Page, button: string, apiPath: string): Promise<void> {
  const [res] = await Promise.all([
    page.waitForResponse((r) => r.url().includes(apiPath) && r.request().method() !== "GET", { timeout: 30_000 }),
    page.click(button),
  ]);
  expect(res.status(), `${button} → ${res.url()}`).toBeLessThan(300);
}

/**
 * Resolves on the dashboard's next autosave to `apiPath`. Autosave waits for a pause in
 * typing, so start waiting before the last keystroke settles.
 */
async function autosaved(page: Page, apiPath: string): Promise<void> {
  const res = await page.waitForResponse(
    (r) => r.url().includes(apiPath) && r.url().includes("autosave=true") && r.request().method() !== "GET",
    { timeout: 30_000 },
  );
  expect(res.status(), `autosave → ${res.url()}`).toBeLessThan(300);
}

/** With autosave, Create New makes a draft and opens it: wait for its form, not the create page's. */
async function openedShopDraft(page: Page): Promise<void> {
  await page.waitForFunction(() => /\/admin\/collections\/shop-items\/\d+$/.test(location.pathname), { timeout: 30_000 });
  await page.waitForSelector("#field-kind");
}

/** The Live Preview frame once it shows `pathname`. */
async function previewFrame(page: Page, pathname: string): Promise<Frame> {
  const deadline = Date.now() + 20_000;
  while (Date.now() < deadline) {
    const frame = page.frames().find((f) => f !== page.mainFrame() && URL.canParse(f.url()) && new URL(f.url()).pathname === pathname);
    if (frame) return frame;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No preview frame at ${pathname}; frames: ${page.frames().map((f) => f.url()).join(", ")}`);
}

/**
 * Starts counting the animation frames in which the whole dashboard is hidden. React hides a
 * suspended tree by setting `display: none !important` on it; under cacheComponents Payload's
 * root boundary takes the form and the Live Preview with it. Returns a reader for the count.
 */
async function countBlankDashboard(page: Page): Promise<() => Promise<number>> {
  await page.evaluate(() => {
    const w = window as unknown as { blankFrames: number };
    w.blankFrames = 0;
    const tick = () => {
      const hidden = [...document.body.children].some(
        (el) => (el as HTMLElement).style.getPropertyValue("display") === "none" && (el as HTMLElement).style.getPropertyPriority("display") === "important",
      );
      if (hidden) w.blankFrames++;
      requestAnimationFrame(tick);
    };
    tick();
  });
  return () => page.evaluate(() => (window as unknown as { blankFrames: number }).blankFrames);
}

/** The page-transition curtain's `display` in a page or a frame. */
const curtainDisplay = (target: Page | Frame) => target.$eval(".curtain", (el) => getComputedStyle(el).display);

/** Waits for the frame's visible text to include `text`, in any case: headings are set in capitals. */
async function frameShows(frame: Frame, text: string): Promise<void> {
  await frame.waitForFunction(
    (t) => document.body.innerText.replace(/\s+/g, " ").toLowerCase().includes(t.toLowerCase()),
    { timeout: 10_000 },
    text,
  );
}

describe("dashboard flows", () => {
  beforeAll(async () => {
    token = await apiLogin();
    originalHome = await api<P.Home>("/api/globals/home?depth=0");
    browser = await openBrowser();
  });

  afterAll(async () => {
    await browser?.close();
    if (!token) return;
    if (originalAbout) {
      await api("/api/globals/about", "POST", { hero: originalAbout.hero, _status: "published" });
      expect((await api<P.About>("/api/globals/about?depth=0")).hero).toEqual(originalAbout.hero);
    }
    if (originalHome) {
      await api("/api/globals/home", "POST", { meet: originalHome.meet, hero: originalHome.hero, _status: "published" });
      const restored = await api<P.Home>("/api/globals/home?depth=0");
      expect(restored.meet).toEqual(originalHome.meet);
      expect(restored.hero).toEqual(originalHome.hero);
    }
    if (worship) {
      await api(`/api/event-dates/${worship.id}`, "PATCH", { link: worship.link, linkKind: worship.linkKind, _status: "published" });
      expect((await api<P.EventDate>(`/api/event-dates/${worship.id}?depth=0`)).link ?? null).toEqual(worship.link ?? null);
    }
    if (itemId) await api(`/api/shop-items/${itemId}`, "DELETE");
    if (editorId) await api(`/api/users/${editorId}`, "DELETE");
    // Anything a flow created by mistake, such as an image that should have been blocked.
    for (const collection of ["images", "shop-items"]) {
      await api(`/api/${collection}?where[createdAt][greater_than]=${encodeURIComponent(startedAt)}`, "DELETE");
    }
  });

  it(
    "Autosave → Preview shows the draft; visitors see the published heading; Publish makes it live",
    async () => {
      const heading = new RegExp(`mercy ${stamp}`, "i");
      const editor = await newPage(true);
      await editor.goto(`${baseUrl}/admin/globals/home`, { waitUntil: "load" });
      await typeInto(editor, "#field-meet__heading", `A voice of *mercy* ${stamp}`);
      await autosaved(editor, "/api/globals/home");

      // Preview opens in a new tab; following its link in the editor's session is the same request.
      const preview = await editor.$eval("#preview-button", (a) => (a as HTMLAnchorElement).href);
      await editor.goto(preview, { waitUntil: "load" });
      expect(new URL(editor.url()).pathname).toBe("/");
      expect(await textOf(editor, "#main")).toMatch(heading);

      const visitor = await newPage(false);
      await visitor.goto(`${baseUrl}/`, { waitUntil: "load" });
      expect(await textOf(visitor, "#main")).not.toContain(stamp);

      await editor.goto(`${baseUrl}/admin/globals/home`, { waitUntil: "load" });
      await editor.waitForSelector("#field-meet__heading");
      expect(await editor.$eval("#field-meet__heading", (el) => (el as HTMLInputElement).value)).toContain(stamp);
      await submit(editor, "#action-save", "/api/globals/home");

      await visitor.reload({ waitUntil: "load" });
      expect(await textOf(visitor, "#main")).toMatch(heading);
    },
    UI_FLOW,
  );

  it(
    "an event's link shows its button on /events, and clearing it removes the button",
    async () => {
      const found = await api<{ docs: P.EventDate[] }>(`/api/event-dates?where[title][equals]=${encodeURIComponent("A Night of Worship")}&depth=0`);
      const event = found.docs[0];
      worship = { id: event.id, link: event.link, linkKind: event.linkKind };
      const adminPath = `${baseUrl}/admin/collections/event-dates/${event.id}`;
      const apiPath = `/api/event-dates/${event.id}`;
      const href = `https://example.org/stamp-${stamp}`;
      const button = `#main a[href="${href}"]`;

      const editor = await newPage(true);
      await editor.goto(adminPath, { waitUntil: "load" });
      // Publish only after the autosave the typing starts: a click during it is lost.
      const typed = autosaved(editor, apiPath);
      await typeInto(editor, "#field-link", href);
      await typed;
      await submit(editor, "#action-save", apiPath);

      const visitor = await newPage(false);
      await visitor.goto(`${baseUrl}/events`, { waitUntil: "load" });
      const links = await visitor.$$eval(button, (els) => els.map((el) => ({ target: el.getAttribute("target"), text: el.textContent ?? "" })));
      expect(links.length).toBeGreaterThan(0);
      expect(links.every((link) => link.target === "_blank")).toBe(true);
      expect(links.some((link) => link.text.includes("Register"))).toBe(true);

      await editor.goto(adminPath, { waitUntil: "load" });
      await editor.waitForSelector("#field-link");
      await editor.$eval("#field-link", (el) => (el as HTMLInputElement).select());
      const cleared = autosaved(editor, apiPath);
      await editor.keyboard.press("Backspace");
      await cleared;
      await submit(editor, "#action-save", apiPath);

      await visitor.reload({ waitUntil: "load" });
      expect(await visitor.$(button)).toBeNull();
    },
    UI_FLOW,
  );

  it("an old programme address is gone", async () => {
    expect((await fetch(`${baseUrl}/events/back-to-bethel-retreat`)).status).toBe(404);
  });

  it(
    "blocks an image without alt text",
    async () => {
      const before = await count("images");
      const editor = await newPage(true);
      await editor.goto(`${baseUrl}/admin/collections/images/create`, { waitUntil: "load" });
      const file = await editor.waitForSelector('input[type="file"]');
      await file!.uploadFile(IMAGE);
      await editor.waitForSelector("#field-alt");
      await editor.click("#action-save");

      await editor.waitForSelector(".field-type.error #field-alt", { timeout: 30_000 });
      expect(await count("images")).toBe(before);
    },
    UI_FLOW,
  );

  it(
    "blocks a shop item with no format",
    async () => {
      const before = await countPublished("shop-items");
      const editor = await newPage(true);
      await editor.goto(`${baseUrl}/admin/collections/shop-items/create`, { waitUntil: "load" });
      await openedShopDraft(editor);
      await choose(editor, "kind", "Course");
      await typeInto(editor, "#field-heading", "New *Thing*");
      await typeInto(editor, "#field-blurb", "A test that should not be saved.");
      await typeInto(editor, "#field-year", "2026");
      await typeInto(editor, "#field-meta", "4 weeks · Online");
      await choose(editor, "cover", "Ember");
      await typeInto(editor, "#field-description", "It has no formats, so it cannot be published.");
      await editor.click("#action-save");

      await editor.waitForFunction(() => document.body.innerText.includes("Add at least one format."), { timeout: 30_000 });
      expect(await countPublished("shop-items")).toBe(before);
    },
    UI_FLOW,
  );

  it(
    "Live Preview: typing updates the page beside the form; visitors see it only after Publish",
    async () => {
      // The first flow publishes `stamp` in the Meet heading, so this one marks its own text.
      const mark = `live-${stamp}`;
      const editor = await newPage(true);
      await editor.goto(`${baseUrl}/admin/globals/home`, { waitUntil: "load" });
      const frame = await previewFrame(editor, "/");
      await frameShows(frame, "meet the pastor");
      const blankFrames = await countBlankDashboard(editor);
      await typeInto(editor, "#field-hero__tagline", `Raising a faithful generation ${mark}`);
      await autosaved(editor, "/api/globals/home");
      await frameShows(frame, mark);
      expect(await blankFrames(), "frames in which the dashboard and its preview went blank").toBe(0);
      expect(await curtainDisplay(frame), "the page-transition curtain inside Live Preview").toBe("none");

      const visitor = await newPage(false);
      await visitor.goto(`${baseUrl}/`, { waitUntil: "load" });
      expect(await textOf(visitor, "#main")).not.toContain(mark);
      expect(await curtainDisplay(visitor), "the curtain on a page opened on its own").toBe("block");

      await submit(editor, "#action-save", "/api/globals/home");
      await visitor.reload({ waitUntil: "load" });
      expect(await textOf(visitor, "#main")).toContain(mark);
    },
    UI_FLOW,
  );

  it(
    "Live Preview: a half-filled course shows what to fill in, then the page",
    async () => {
      const editor = await newPage(true);
      await editor.goto(`${baseUrl}/admin/collections/shop-items/create`, { waitUntil: "load" });
      await openedShopDraft(editor);
      await choose(editor, "kind", "Course");
      // A pause mid-heading autosaves the half-typed heading; the address still follows the whole one.
      await typeInto(editor, "#field-heading", `Live *Preview* ${stamp}`);
      await autosaved(editor, "/api/shop-items/");
      await editor.focus("#field-heading");
      await editor.keyboard.press("End");
      await editor.keyboard.type(" course");
      await autosaved(editor, "/api/shop-items/");

      const frame = await previewFrame(editor, `/shop/live-preview-${stamp}-course`);
      await frameShows(frame, pageErrorUi.dashboard);

      await typeInto(editor, "#field-blurb", "A course filled in beside its preview.");
      await typeInto(editor, "#field-year", "2026");
      await typeInto(editor, "#field-meta", "4 weeks · Online");
      await choose(editor, "cover", "Ember");
      await typeInto(editor, "#field-description", "Written while the page beside it updates.");
      const [addFormat] = await editor.$$("xpath/.//button[normalize-space()='Add Format']");
      if (!addFormat) throw new Error("No Add Format button.");
      await addFormat.click();
      await typeInto(editor, "#field-formats__0__label", "Online");
      await typeInto(editor, "#field-formats__0__priceNgn", "5000");
      await typeInto(editor, "#field-formats__0__priceUsd", "5");
      await autosaved(editor, "/api/shop-items/");
      await frameShows(frame, `Live Preview ${stamp} course`);
    },
    UI_FLOW,
  );

  it(
    "Live Preview shows About's hero line as it is typed",
    async () => {
      originalAbout = await api<P.About>("/api/globals/about?depth=0");
      const mark = ` instant-${stamp}`;
      const editor = await newPage(true);
      const autosaves: number[] = [];
      editor.on("response", (r) => {
        if (r.url().includes("/api/globals/about") && r.url().includes("autosave=true")) autosaves.push(Date.now());
      });
      await editor.goto(`${baseUrl}/admin/globals/about`, { waitUntil: "load" });
      const frame = await previewFrame(editor, "/about");
      await frameShows(frame, originalAbout.hero.line);

      // Typed at the end of the line, never over it: the field keeps its text.
      await editor.waitForSelector("#field-hero__line");
      await editor.$eval("#field-hero__line", (el) => {
        const input = el as HTMLInputElement;
        input.focus();
        input.setSelectionRange(input.value.length, input.value.length);
      });
      // Both times are taken inside the browser, so the test's own round trips are not counted.
      await frame.evaluate((t) => {
        const w = window as unknown as { shownAt?: number };
        new MutationObserver((_, observer) => {
          if (!document.body.innerText.includes(t)) return;
          w.shownAt = Date.now();
          observer.disconnect();
        }).observe(document.body, { subtree: true, childList: true, characterData: true });
      }, mark.trim());
      await editor.evaluate(() => {
        document.addEventListener("keydown", () => ((window as unknown as { lastKey: number }).lastKey = Date.now()), true);
      });
      await editor.keyboard.type(mark, { delay: 100 }); // about as fast as a person types
      await frame.waitForFunction(() => (window as unknown as { shownAt?: number }).shownAt, { timeout: 5_000 });
      const shown = await frame.evaluate(() => (window as unknown as { shownAt: number }).shownAt);
      const lastKey = await editor.evaluate(() => (window as unknown as { lastKey: number }).lastKey);
      expect(shown - lastKey, "ms from the last key to the preview").toBeLessThan(500);
      expect(autosaves.filter((t) => t > lastKey && t < shown), "autosaves finished between the last key and the preview").toEqual([]);

      // A different picture for the portrait arrives in the preview without a save.
      const srcs = () => frame.$$eval("img", (imgs) => imgs.map((i) => i.currentSrc || i.src).join(" "));
      const before = await srcs();
      const field = "#field-hero__portrait";
      await editor.waitForSelector(field);
      await editor.$eval(field, (el) => (el.querySelector(".upload-relationship-details__remove") as HTMLElement).click());
      await editor.waitForFunction(
        (sel) => [...document.querySelectorAll(`${sel} button`)].some((b) => /choose from existing/i.test(b.textContent ?? "")),
        {},
        field,
      );
      await editor.$eval(field, (el) =>
        ([...el.querySelectorAll("button")].find((b) => /choose from existing/i.test(b.textContent ?? "")) as HTMLElement).click(),
      );
      await editor.waitForSelector("[class*=drawer] tr[data-id]");
      const picked = await editor.$$eval(
        "[class*=drawer] tr[data-id]",
        (rows, id) => {
          const row = rows.find((r) => r.getAttribute("data-id") !== String(id))!;
          (row.querySelector("td a") as HTMLElement).click();
          return row.getAttribute("data-id");
        },
        originalAbout.hero.portrait as number,
      );
      expect(picked).toBeTruthy();
      await frame.waitForFunction((b) => [...document.images].map((i) => i.currentSrc || i.src).join(" ") !== b, { timeout: 5_000 }, before);
    },
    UI_FLOW,
  );

  it("a shop item published after the build opens at its address", async () => {
    const { doc } = await api<{ doc: P.ShopItem }>("/api/shop-items", "POST", {
      kind: "course",
      heading: `Test *Item* ${stamp}`,
      blurb: "Published after the build.",
      year: 2026,
      meta: "4 weeks · Online",
      cover: "ember",
      description: "A course added after the site was built.",
      formats: [{ label: "Online", priceNgn: 1000, priceUsd: 1, buy: [{ blockType: "email", label: "Order by email" }] }],
      _status: "published",
    });
    itemId = doc.id;
    expect(doc.slug).toBe(`test-item-${stamp}`);

    const page = await fetch(`${baseUrl}/shop/test-item-${stamp}`);
    expect(page.status).toBe(200);
    expect(plainText(await page.text())).toContain(`Test Item ${stamp}`);
    expect(plainText(await (await fetch(`${baseUrl}/shop`)).text())).toContain(`Test Item ${stamp}`);
  });

  it("Preview refuses another site and logged-out visitors", async () => {
    const auth = { headers: { Authorization: `JWT ${token}` }, redirect: "manual" } as const;
    expect((await fetch(`${baseUrl}/next/preview?path=${encodeURIComponent("/\\evil.com")}`, auth)).status).toBe(400);
    expect((await fetch(`${baseUrl}/next/preview?path=/`, { redirect: "manual" })).status).toBe(401);
    // The same login with a path on this site is let in, so the 400 is about the path.
    expect((await fetch(`${baseUrl}/next/preview?path=/`, auth)).status).toBe(307);
  });

  it("an editor cannot make themselves an admin or see other users", async () => {
    const email = `e2e-editor-${stamp}@example.com`;
    const password = `e2e-${stamp}-${Math.random().toString(36).slice(2)}`;
    const { doc } = await api<{ doc: P.User }>("/api/users", "POST", { email, password, name: "E2E editor", role: "editor" });
    editorId = doc.id;

    const login = await fetch(`${baseUrl}/api/users/login`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const editorToken = ((await login.json()) as { token: string }).token;

    await fetch(`${baseUrl}/api/users/${editorId}`, {
      method: "PATCH",
      headers: { Authorization: `JWT ${editorToken}`, "content-type": "application/json" },
      body: JSON.stringify({ role: "admin" }),
    });
    expect((await api<P.User>(`/api/users/${editorId}`)).role).toBe("editor");

    const seen = await api<{ docs: P.User[] }>("/api/users?limit=100", "GET", undefined, editorToken);
    expect(seen.docs.map((user) => user.email)).toEqual([email]);
  });
});
