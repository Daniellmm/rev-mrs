# Live Preview While Editing Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The dashboard shows the real page beside the form and refreshes it about a second after each pause in typing, with drafts autosaved and nothing live until Publish.

**Architecture:** Payload's built-in Live Preview frames the existing `/next/preview?path=…` route. Pages autosave as drafts. After each save the dashboard posts `payload-document-event` to the frame, and a small client component calls `router.refresh()`, so the server re-renders the real page from the latest draft. Half-filled drafts land on new error pages, which tell the assistant what to fill in and retry after every save.

**Tech Stack:** Payload 3.95.0, `@payloadcms/live-preview-react` 3.95.0, Next.js 16.5 (App Router, Cache Components), React 19.3, Vitest, Puppeteer.

**Spec:** `docs/superpowers/specs/2026-12-12-live-preview-design.md`. It builds on `docs/superpowers/specs/2026-12-10-payload-cms-design.md` ("Stage 2").

## Global Constraints

- Work on branch `feat/live-preview`. Never `git add -A` or `git add .`. Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Pin Payload packages exactly: `@payloadcms/live-preview-react` **3.95.0**. Use npm. Never `--force` or `--legacy-peer-deps`.
- Before writing Next.js code, read the relevant guide in `node_modules/next/dist/docs/` (AGENTS.md). Next 16.5 error pages receive `retry()`, which has been stable since 16.3.
- Interface wording lives in `src/content/ui.ts`, never in components.
- The dashboard is run by a non-technical assistant. Use plain words, and show no technical detail in anything they see.
- If a production build fails, stop and ask the user before going further.
- Never print the admin credentials. Scripts read `.env` themselves.
- Shell: prefix node, npm and docker commands with `export PATH="$HOME/.nvm/versions/node/v24.24.0/bin:/usr/local/bin:$PATH"`.
- The dev server may be running on port 3200 from this checkout. Next 16 builds into a separate folder from `next dev`, so `npm run build` can run alongside it.

## Review Focus

1. **A visitor whose page fails on first load** must see nothing, then the visitor message. They must never see the dashboard sentence, even before the page's script runs. Pinned by `PageError`'s "renders nothing while it isn't known" test (Task 6).
2. **The Exit pill in a normal Preview tab** must still work, since it is the only way out of Draft Mode there. Pinned by `PreviewPill`'s "outside the dashboard" test (Task 5).
3. **Saves that aren't autosaves** (Publish, Save draft on audio, unpublish, delete) must still clear the visitors' cache at once. Pinned by `clearTag`'s tests (Task 2).
4. **A new item with no slug yet** must preview its list page, then its own page once autosave gives it a slug. Pinned by the Live Preview URL test (Task 3) and the half-filled end-to-end flow (Task 7).
5. **An error in the shared layout** (Site settings, menu, footer) is handled only by `global-error.tsx`, which must render a whole document. Pinned by the global error test (Task 6).

---

### Task 1: Autosave on every drafted page and item except audio

**Files:**
- Create: `src/cms/versions.ts`
- Modify: the 8 files in `src/cms/globals/` (`About`, `Contact`, `EventsPage`, `Home`, `MediaPage`, `ShopPage`, `SiteSettings`, `WordForToday`); `src/cms/collections/{ShopItems,EventProgrammes,EventDates,VideoEdits}.ts`
- Create: `src/migrations/<timestamp>_live_preview_autosave.{ts,json}` (generated); Modify: `src/migrations/index.ts` (generated)
- Test: `src/cms/config.test.ts`

**Interfaces:**
- Produces: `export const autosaveDrafts = { autosave: { interval: 800 } } as const;` in `src/cms/versions.ts`. Each autosaving config uses `versions: { drafts: autosaveDrafts, max: 20 }` (globals) or `{ drafts: autosaveDrafts, maxPerDoc: 20 }` (collections).

- [ ] **Step 1: Replace the drafts test** in `src/cms/config.test.ts`. The current test is "every content collection and global keeps 20 drafted versions".

```ts
it("every content collection and global keeps 20 drafted versions, autosaving except audio", () => {
  const autosave = { autosave: { interval: 800 } };
  for (const c of contentCollections) {
    expect(c.versions, c.slug).toMatchObject({ drafts: c.slug === "audio-messages" ? true : autosave, maxPerDoc: 20 });
  }
  for (const g of globals) expect(g.versions, g.slug).toMatchObject({ drafts: autosave, max: 20 });
});
```

- [ ] **Step 2: Run** `npx vitest run src/cms/config.test.ts`. Expected: FAIL, because `drafts` is `true` and not `{ autosave: { interval: 800 } }`.
- [ ] **Step 3: Implement.** Create `src/cms/versions.ts`, with a one-line comment: autosave keeps a draft about 0.8 s after the editor pauses, and audio is left out because a new upload can't be saved before its file is attached. Then use it in the 12 configs. `AudioMessages.ts` is unchanged.
- [ ] **Step 4: Run** `npx vitest run src/cms/config.test.ts`. Expected: PASS.
- [ ] **Step 5: Generate the migration.** Run `npx payload migrate:create live_preview_autosave`.
  - Expected: a new `src/migrations/<timestamp>_live_preview_autosave.ts` that adds an `autosave` boolean column (with an index) to the version tables of the 4 collections and 8 globals, and nothing else. Read the generated SQL and confirm.
  - `src/migrations/index.ts` lists the new migration.
- [ ] **Step 6: Prove the migration applies** on a scratch database, as in Stage 2 Task 16:
  1. `docker compose exec -T db psql -U revstella -c "CREATE DATABASE revstella_migrate_check"`
  2. `DATABASE_URL=postgres://revstella:revstella@127.0.0.1:5433/revstella_migrate_check NODE_ENV=production npx payload migrate`, with the other `.env` values loaded.
  3. Expected: both migrations run. `\d _home_v` shows `autosave`.
  4. Drop the database.
- [ ] **Step 7: Regenerate types.** Run `npm run generate:types`. Expected: `src/payload-types.ts` gains `autosave?: boolean | null` only on version types, or doesn't change. Then run `npm run typecheck`. Expected: clean.
- [ ] **Step 8: Commit.** Stage `src/cms/versions.ts`, the 12 configs, `src/cms/config.test.ts`, `src/migrations/*` and `src/payload-types.ts` by name. Message: `feat(cms): pages and items save themselves as drafts while being edited`.

### Task 2: Autosaves don't clear the visitors' cache

**Files:**
- Modify: `src/cms/hooks/revalidate.ts`
- Test: `src/cms/hooks/revalidate.test.ts`

**Interfaces:**
- Produces: `clearTag(tag: string, context: { disableRevalidate?: boolean }, req?: { searchParams?: URLSearchParams }): void`. It does nothing when `req?.searchParams?.get("autosave") === "true"`. `revalidateCollection` and `revalidateGlobal` pass the hook's `req`.

- [ ] **Step 1: Add tests** to `revalidate.test.ts`. `hookArgs` gains an optional `req`, which defaults to `{}`: `({ context, req = {} }: { context: Record<string, unknown>; req?: object }) => ({ context, doc: { id: 1 }, previousDoc: { id: 1 }, req, collection: {}, global: {}, operation: "update" }) as never`.

```ts
it("leaves the cache alone for an autosave, which only changes a draft", async () => {
  const req = { searchParams: new URLSearchParams("autosave=true&draft=true") };
  await revalidateGlobal("home")(hookArgs({ context: {}, req }));
  await revalidateCollection("shop-items").afterChange[0](hookArgs({ context: {}, req }));
  expect(revalidateTag).not.toHaveBeenCalled();
});

it("still clears for Save draft, Publish and unpublish, which aren't autosaves", async () => {
  const req = { searchParams: new URLSearchParams("draft=true") };
  await revalidateCollection("audio-messages").afterChange[0](hookArgs({ context: {}, req }));
  expect(revalidateTag).toHaveBeenCalledWith("audio-messages", { expire: 0 });
});
```

- [ ] **Step 2: Run** `npx vitest run src/cms/hooks/revalidate.test.ts`. Expected: the first new test FAILS, because `revalidateTag` was called. The second passes; it pins behaviour that must not change.
- [ ] **Step 3: Implement** the `clearTag` signature above. Update the docblock: autosaves only change drafts, which visitors never see.
- [ ] **Step 4: Run** the same command. Expected: PASS, along with the existing tests.
- [ ] **Step 5: Commit** `revalidate.ts` and `revalidate.test.ts`: `fix(cms): autosaves leave the visitors' cache alone`.

### Task 3: Live Preview beside the form

**Files:**
- Create: `src/cms/live-preview.ts`
- Modify: `src/payload.config.ts` (`admin.livePreview: livePreview`)
- Test: `src/cms/config.test.ts`

**Interfaces:**
- Consumes: `previewUrl(path)`, `previewPathFor(slug: PreviewSlug, doc?)` from `src/lib/cms/preview.ts`.
- Produces: `export const livePreview: RootLivePreviewConfig` in `src/cms/live-preview.ts`, with:
  - `collections: ["shop-items", "event-programmes", "event-dates", "video-edits", "audio-messages"]`
  - `globals`: the 8 global slugs
  - `breakpoints: [{ name: "phone", label: "Phone", width: 375, height: 667 }, { name: "tablet", label: "Tablet", width: 768, height: 1024 }, { name: "desktop", label: "Desktop", width: 1440, height: 900 }]`
  - `openByDefault: true`
  - `url: ({ data, collectionConfig, globalConfig }) => previewUrl(previewPathFor((collectionConfig ?? globalConfig)!.slug as PreviewSlug, { slug: typeof data.slug === "string" ? data.slug : null }))`

- [ ] **Step 1: Add tests** to `config.test.ts`, importing `livePreview`:

```ts
describe("Live Preview", () => {
  const url = (slug: string, data: Record<string, unknown>) => {
    const entity = everything.find((e) => e.slug === slug)!;
    const isGlobal = globals.includes(entity as GlobalConfig);
    const build = livePreview.url as (args: Record<string, unknown>) => string;
    return build({ data, req: {}, locale: {}, payload: {}, ...(isGlobal ? { globalConfig: entity } : { collectionConfig: entity }) });
  };

  it("is beside every form that has a Preview button, and only those", () => {
    expect(livePreview.collections?.sort()).toEqual(contentCollections.map((c) => c.slug).sort());
    expect(livePreview.globals?.sort()).toEqual(globals.map((g) => g.slug).sort());
  });

  it("shows the same page as the Preview button", () => {
    for (const entity of [...contentCollections, ...globals]) {
      for (const data of [{}, { slug: "x" }]) expect(url(entity.slug, data), entity.slug).toBe(entity.admin?.preview?.(data, {} as never));
    }
  });

  it("previews a new item's list until it has a slug", () => {
    expect(url("shop-items", {})).toBe("/next/preview?path=%2Fshop");
    expect(url("shop-items", { slug: "solitude" })).toBe("/next/preview?path=%2Fshop%2Fsolitude");
  });

  it("opens by default, with phone, tablet and desktop sizes", () => {
    expect(livePreview.openByDefault).toBe(true);
    expect(livePreview.breakpoints?.map((b) => [b.label, b.width, b.height])).toEqual([["Phone", 375, 667], ["Tablet", 768, 1024], ["Desktop", 1440, 900]]);
  });
});
```

- [ ] **Step 2: Run** `npx vitest run src/cms/config.test.ts`. Expected: FAIL, "Cannot find module './live-preview'".
- [ ] **Step 3: Implement** `src/cms/live-preview.ts` as in Produces, with a comment pointing to spec §3.1. Set `admin.livePreview: livePreview` in `payload.config.ts`.
- [ ] **Step 4: Run** the same command. Expected: PASS.
- [ ] **Step 5: Regenerate the import map.** Run `npm run generate:importmap`. Expected: no change, because Live Preview needs no custom component. If it did change, include the file in the commit.
- [ ] **Step 6: Commit** `live-preview.ts`, `payload.config.ts` and `config.test.ts`: `feat(cms): Live Preview shows the real page beside the form`.

### Task 4: A shop item with no format can't be shown yet

**Files:**
- Modify: `src/cms/collections/ShopItems.ts` (`formats`: add `required: true`), `src/lib/cms/map.ts` (`toShopItem`), `src/payload-types.ts` (regenerated)
- Test: `src/lib/cms/map.test.ts`, `src/cms/config.test.ts`

**Interfaces:**
- Produces: `toShopItem(doc)` throws `Missing format at shop-items/${slugOf(doc)}.formats` when `doc.formats` is empty or missing. `mapShowable` (e896c9b) then leaves the item out of Draft Mode lists.

- [ ] **Step 1: Add tests.**
  - In `map.test.ts`, under "shop": `it("refuses an item with no format, since its buy panel needs one", () => expect(() => toShopItem(shopItem("bare", { formats: [] }))).toThrow("Missing format at shop-items/bare.formats"))`.
  - In `config.test.ts`, under "the Images list" or a new `describe("shop items")`: `it("marks formats required, so it shows a * like the others", () => expect(ShopItems.fields.find((f) => "name" in f && f.name === "formats")).toMatchObject({ required: true }))`.
- [ ] **Step 2: Run** `npx vitest run src/lib/cms/map.test.ts src/cms/config.test.ts`. Expected: both new tests FAIL. The map test fails because nothing was thrown.
- [ ] **Step 3: Implement.** In `ShopItems.ts`, add `required: true` to `formats`, keeping the custom `validate`, so the message stays "Add at least one format.". In `map.ts`, check for an empty `doc.formats` at the top of `toShopItem`.
- [ ] **Step 4: Run** the same command. Expected: PASS. Then `npm test`. Expected: all pass. The fixtures' books all have formats.
- [ ] **Step 5: Regenerate types** with `npm run generate:types`. Expected: `formats` becomes non-optional on `ShopItem`. Run `npm run typecheck` and fix any `formats?.` that is now a lint or type error.
- [ ] **Step 6: Commit** the three source files and two tests: `fix(cms): a shop item without a format is treated as unfinished`.

### Task 5: The page refreshes after each save; the pill stays out of the dashboard

**Files:**
- Modify: `package.json`, `package-lock.json` (`npm install --save-exact @payloadcms/live-preview-react@3.95.0`)
- Create: `src/components/layout/framed.ts`, `src/components/layout/LivePreviewRefresh.tsx`, `src/components/layout/PreviewPill.tsx`, `src/components/layout/DraftModeTools.tsx`
- Modify: `src/components/layout/PreviewBanner.tsx`
- Test: `src/components/layout/framed.test.ts`, `src/components/layout/PreviewPill.test.ts`

**Interfaces:**
- Produces:
  - `isFramed(win: { self: unknown; top: unknown }): boolean`: `true` when `win.self !== win.top`, or when reading `top` throws.
  - `useFramed(): boolean | null`: `useSyncExternalStore` with a no-op subscribe, client snapshot `isFramed(window)`, server snapshot `null`.
  - `LivePreviewRefresh({ refresh }: { refresh: () => void })`, `"use client"`: renders Payload's `RefreshRouteOnSave` with that `refresh` and `serverURL` set to `window.location.origin`. It renders nothing until the origin is known (server snapshot `""`).
  - `PreviewPill({ framed }: { framed: boolean | null })`: today's pill markup and Exit form, moved unchanged from `PreviewBanner`. It renders only when `framed === false`.
  - `DraftModeTools()`, `"use client"`: `useRouter()` plus `useFramed()`. It renders `<LivePreviewRefresh refresh={…router.refresh…} />` and `<PreviewPill framed={framed} />`, with `refresh` held stable by `useCallback`.
  - `PreviewBanner()` (server, unchanged contract): `null` outside Draft Mode, otherwise `<DraftModeTools />`.

- [ ] **Step 1: Write the tests.**

```ts
// framed.test.ts
import { describe, expect, it } from "vitest";
import { isFramed } from "./framed";

describe("isFramed", () => {
  const top = {};
  it("is false for a page in its own tab", () => expect(isFramed({ self: top, top })).toBe(false));
  it("is true inside the dashboard's frame", () => expect(isFramed({ self: {}, top })).toBe(true));
  it("is true when the frame's parent can't be read", () =>
    expect(isFramed({ self: {}, get top(): unknown { throw new Error("blocked"); } })).toBe(true));
});
```

```ts
// PreviewPill.test.ts
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { previewUi } from "@/content/ui";
import { PreviewPill } from "./PreviewPill";

const html = (framed: boolean | null) => renderToStaticMarkup(createElement(PreviewPill, { framed }));

describe("the Previewing drafts pill", () => {
  it("shows outside the dashboard, with a way out of Draft Mode", () => {
    expect(html(false)).toContain(previewUi.label);
    expect(html(false)).toContain('action="/next/exit-preview"');
  });
  it("stays out of the dashboard's frame", () => expect(html(true)).toBe(""));
  it("shows nothing until the page knows where it is", () => expect(html(null)).toBe(""));
});
```

- [ ] **Step 2: Run** `npx vitest run src/components/layout/framed.test.ts src/components/layout/PreviewPill.test.ts`. Expected: FAIL, because neither module exists.
- [ ] **Step 3: Install the package.** Run `npm install --save-exact @payloadcms/live-preview-react@3.95.0`.
  - Expected: `"@payloadcms/live-preview-react": "3.95.0"` in `package.json`, and no ERESOLVE involving Payload or React.
  - Read `node_modules/@payloadcms/live-preview-react/dist/RefreshRouteOnSave.d.ts` and confirm the props are `refresh` and `serverURL` (plus the optional `apiRoute` and `depth`). If they differ, rule on it and ledger it.
- [ ] **Step 4: Implement** the five modules per Interfaces. Read `node_modules/next/dist/docs/app/api-reference/functions/use-router.md` first. `PreviewBanner`'s docblock gains one line: in Draft Mode it also refreshes the page after each dashboard save.
- [ ] **Step 5: Run** the Step 2 command. Expected: PASS. Then `npm test`, `npm run lint` and `npm run typecheck`. Expected: all clean.
- [ ] **Step 6: Commit** `package.json`, `package-lock.json`, the five component files and the two tests: `feat(site): previews refresh after each dashboard save; the pill stays out of the dashboard`.

### Task 6: Friendly error pages that recover by themselves

**Files:**
- Modify: `src/content/ui.ts` (add `pageErrorUi`)
- Create: `src/components/layout/PageError.tsx`, `src/app/(site)/error.tsx`, `src/app/global-error.tsx`
- Test: `src/components/layout/PageError.test.ts`, `src/app/global-error.test.ts`

**Interfaces:**
- Produces:
  - `pageErrorUi`, with this exact copy:

```ts
export const pageErrorUi = {
  dashboard: "This page will appear here once every field marked * is filled in.",
  heading: "Something went wrong",
  text: "This page didn't load. Please try again.",
  retry: "Try again",
};
```

  - `PageError({ framed, retry }: { framed: boolean | null; retry: () => void })`:
    - `null` → renders nothing.
    - `true` → a section with `<p role="status">{pageErrorUi.dashboard}</p>` and `<LivePreviewRefresh refresh={retry} />`.
    - `false` → a section with `<h1>{heading}</h1>`, `<p>{text}</p>` and `<button type="button" onClick={retry} className={pillClasses("solid-light")}>{retry}</button>`.
    - It uses the 404 page's frame: `section.flex.min-h-[90svh].items-center.bg-ink.pb-20.pt-32.text-paper` with `Container`, headings in `font-display`, and no motion.
  - `src/app/(site)/error.tsx`, `"use client"`: `export default function PageErrorBoundary({ retry }: { error: unknown; retry: () => void })` returns `<PageError framed={useFramed()} retry={retry} />`.
  - `src/app/global-error.tsx`, `"use client"`: it imports `fontVariables` from `@/app/fonts` and `./(site)/globals.css`, like `global-not-found.tsx`. It renders `<html lang="en" className={fontVariables}><body className="min-h-svh bg-ink"><title>Rev. Stella</title><PageError framed={useFramed()} retry={retry} /></body></html>`.

- [ ] **Step 1: Write the tests.**

```ts
// PageError.test.ts
const html = (framed: boolean | null) => renderToStaticMarkup(createElement(PageError, { framed, retry: () => {} }));

it("tells the assistant what to do, inside the dashboard", () => {
  expect(html(true)).toContain(pageErrorUi.dashboard);
  expect(html(true)).not.toContain(pageErrorUi.heading);
});
it("gives visitors a plain message and a way to try again", () => {
  expect(html(false)).toContain(`>${pageErrorUi.heading}<`);
  expect(html(false)).toContain(pageErrorUi.text);
  expect(html(false)).toMatch(/<button[^>]*type="button"[^>]*>Try again<\/button>/);
  expect(html(false)).not.toContain(pageErrorUi.dashboard);
});
it("renders nothing while it isn't known where the page is", () => expect(html(null)).toBe(""));
```

```ts
// global-error.test.ts: next/font only works in Next's compiler, so the fonts are stubbed.
vi.mock("@/app/fonts", () => ({ fontVariables: "site-fonts" }));
import GlobalError from "./global-error";

it("renders a whole document, since it replaces the site's layout", () => {
  const html = renderToStaticMarkup(createElement(GlobalError, { error: new Error("x"), retry: () => {} }));
  // React may move the <title> into a <head> it adds, so only the outer document is pinned.
  expect(html).toMatch(/^<html lang="en" class="site-fonts">/);
  expect(html).toMatch(/<body[^>]*>/);
  expect(html).toContain("</body></html>");
});
```

- [ ] **Step 2: Run** `npx vitest run src/components/layout/PageError.test.ts src/app/global-error.test.ts`. Expected: FAIL, because the modules don't exist.
  - If Vitest can't import `globals.css`, add `css: false` to the test options in `vitest.config.mts`, or `vi.mock("./(site)/globals.css", () => ({}))`, and ledger the choice.
  - `vitest.config.mts` includes `src/**/*.test.ts`, so `src/app/global-error.test.ts` is picked up.
- [ ] **Step 3: Implement.** Read `node_modules/next/dist/docs/app/api-reference/file-conventions/error.md` (the global-error section) first.
- [ ] **Step 4: Run** the Step 2 command. Expected: PASS. Then `npm test`, lint and typecheck. Expected: clean.
- [ ] **Step 5: Production build.** Run `npm run build`. Expected: it succeeds, the route table is unchanged, and the visitor pages are still `◐`/`○`. If the build fails, stop and ask the user.
- [ ] **Step 6: Commit** `ui.ts`, `PageError.tsx`, both error files and both tests: `feat(site): error pages that tell the assistant what to fill in and recover on save`.

### Task 7: End-to-end flows, README and verification

**Files:**
- Modify: `src/e2e/admin-flows.e2e.test.ts`, `README.md`

**Interfaces:**
- Consumes: everything above. Selectors:
  - `#action-save` is Publish.
  - Fields: `#field-hero__tagline`, `#field-meet__heading`, `#field-heading`, `#field-blurb`, `#field-year`, `#field-meta`, `#field-description`, `#field-formats__0__label`, `#field-formats__0__priceNgn`, `#field-formats__0__priceUsd`.
  - Choose fields with `choose(page, "kind" | "cover", label)`.

- [ ] **Step 1: Add helpers** to the test file:
  - `autosaved(page, apiPath)`: resolves on the next response whose URL contains `apiPath` and `autosave=true`, with a status below 300.
  - `previewFrame(page, pathname)`: polls `page.frames()` for up to 20 s until one frame's URL has that pathname, and returns it.
  - `frameShows(frame, text)`: waits up to 10 s for `document.body.innerText` (whitespace collapsed) to include `text`.
  - `countPublished(collection)`: `totalDocs` with `where[_status][equals]=published`.
- [ ] **Step 2: Update the two existing flows** that autosave breaks:
  - **"Save draft → Preview…"** becomes "Autosave → Preview shows the draft; visitors see the published heading; Publish makes it live". Replace `submit(editor, "#action-save-draft", …)` with `await autosaved(editor, "/api/globals/home")`. Everything else stays.
  - **"blocks a shop item with no format"**: Create New now creates and opens a draft at once. Compare `countPublished("shop-items")` before and after, instead of `count`.
- [ ] **Step 3: Add the two Live Preview flows.**
  - **"Live Preview: typing updates the page beside the form; visitors see it only after Publish"**:
    1. Open `/admin/globals/home` and get `previewFrame(editor, "/")`.
    2. Type `Raising a faithful generation ${stamp}` into `#field-hero__tagline` and await `autosaved`.
    3. `frameShows(frame, stamp)`.
    4. A visitor page at `/` doesn't contain `stamp`.
    5. Click `#action-save`, reload the visitor page, and it contains `stamp`.
  - **"Live Preview: a half-filled course shows what to fill in, then the page"**:
    1. Open `/admin/collections/shop-items/create` and wait for the redirect to `/admin/collections/shop-items/<id>`.
    2. `choose(editor, "kind", "Course")`, type `Live *Preview* ${stamp}` into `#field-heading`, and await `autosaved`.
    3. `previewFrame(editor, `/shop/live-preview-${stamp}`)`, then `frameShows(frame, pageErrorUi.dashboard)`.
    4. Fill blurb, year `2026`, meta `4 weeks · Online`, cover `Ember` and description.
    5. Click the button whose text is "Add Format", and type `Online`, `5000` and `5` into the three format inputs.
    6. Await `autosaved`, then `frameShows(frame, `Live Preview ${stamp}`)`.
  - **`afterAll` changes:** restore `{ meet: originalHome.meet, hero: originalHome.hero }` and assert both are equal to the originals. The existing sweep deletes shop items created since the start.
- [ ] **Step 4: Run the end-to-end suite** as the README describes:
  1. `npm run db:up`, then load `.env` with `DATABASE_URL="$DATABASE_URL_TEST" UPLOADS_DIR=./media-test`.
  2. `npm run seed -- --reset`, `npm run build`, then `npx next start -p 3100` in the background.
  3. `E2E_BASE_URL=http://localhost:3100 npm run test:e2e`.
  4. Expected: 3 files, 14 tests pass. Watch the two new flows fail first if they are run against a build of `main` (optional). Their first real run is against this branch.
  5. Stop the server, and rebuild `.next` with the plain `.env`.
- [ ] **Step 5: README.** Add one paragraph to "Content dashboard → Every day":
  - Pages and items show the real page beside the form and save themselves while you type.
  - Nothing goes live until **Publish changes**.
  - Audio messages still have **Save draft**.
  - Mention the new migration under "Database changes" in one line: "Run `npx payload migrate` on the VPS after pulling this change."
- [ ] **Step 6: Full verification.**
  - `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:integration`, `npm run build`. Expected: all pass.
  - Then on the dev server (port 3200), take screenshots at Desktop and Phone sizes:
    - Home with Live Preview open;
    - a new course with only a heading (the sentence);
    - the same course once filled in.
- [ ] **Step 7: Commit** the e2e file and README: `test(cms): Live Preview flows; autosave replaces Save draft in the dashboard flows`.
