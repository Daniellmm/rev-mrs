import type { Browser, Page } from "puppeteer";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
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
let itemId: number | undefined;
let editorId: number | undefined;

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

describe("dashboard flows", () => {
  beforeAll(async () => {
    token = await apiLogin();
    originalHome = await api<P.Home>("/api/globals/home?depth=0");
    browser = await openBrowser();
  });

  afterAll(async () => {
    await browser?.close();
    if (!token) return;
    if (originalHome) {
      await api("/api/globals/home", "POST", { meet: originalHome.meet, _status: "published" });
      expect((await api<P.Home>("/api/globals/home?depth=0")).meet).toEqual(originalHome.meet);
    }
    if (itemId) await api(`/api/shop-items/${itemId}`, "DELETE");
    if (editorId) await api(`/api/users/${editorId}`, "DELETE");
    // Anything a flow created by mistake, such as an image that should have been blocked.
    for (const collection of ["images", "shop-items"]) {
      await api(`/api/${collection}?where[createdAt][greater_than]=${encodeURIComponent(startedAt)}`, "DELETE");
    }
  });

  it(
    "Save draft → Preview shows the draft; visitors see the published heading; Publish makes it live",
    async () => {
      const heading = new RegExp(`mercy ${stamp}`, "i");
      const editor = await newPage(true);
      await editor.goto(`${baseUrl}/admin/globals/home`, { waitUntil: "load" });
      await typeInto(editor, "#field-meet__heading", `A voice of *mercy* ${stamp}`);
      await submit(editor, "#action-save-draft", "/api/globals/home");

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
      const before = await count("shop-items");
      const editor = await newPage(true);
      await editor.goto(`${baseUrl}/admin/collections/shop-items/create`, { waitUntil: "load" });
      await editor.waitForSelector("#field-kind");
      await choose(editor, "kind", "Course");
      await typeInto(editor, "#field-heading", "New *Thing*");
      await typeInto(editor, "#field-blurb", "A test that should not be saved.");
      await typeInto(editor, "#field-year", "2026");
      await typeInto(editor, "#field-meta", "4 weeks · Online");
      await choose(editor, "cover", "Ember");
      await typeInto(editor, "#field-description", "It has no formats, so it cannot be published.");
      await editor.click("#action-save");

      await editor.waitForFunction(() => document.body.innerText.includes("Add at least one format."), { timeout: 30_000 });
      expect(await count("shop-items")).toBe(before);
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
