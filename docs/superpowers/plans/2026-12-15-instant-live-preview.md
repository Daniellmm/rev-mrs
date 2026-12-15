# Instant Live Preview (the 8 pages) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The dashboard's Live Preview shows edits to the 8 page globals as they are typed, without waiting for an autosave and a server rebuild.

**Architecture:** A browser-side store listens for the `payload-live-preview` messages the dashboard already sends on every form change, swaps bare ids for the pictures and items the page loaded with, and asks Payload to fill in only ids it has not seen. Each page's sections move into a pure view; visitors get the view from the server as today, and in Draft Mode a client wrapper feeds the same view from the store through the existing `map.ts`.

**Tech Stack:** Next.js 16 App Router with `cacheComponents`, React 19, Payload 3.95, Vitest, Puppeteer (e2e).

**Spec:** `docs/superpowers/specs/2026-12-15-instant-live-preview-design.md`

## Global Constraints

- Node is not on the shell's PATH: prefix commands with `export PATH=/Users/mmac/.nvm/versions/node/v24.24.0/bin:$PATH`.
- Spec §3.1 names a `LivePreviewProvider` in the layout. This plan meets the same requirement (one listener, preview only) with a module-level store that starts listening when the first live wrapper subscribes, so the layout and its prerendering stay untouched.
- Only globals: `home`, `about`, `contact`, `events-page`, `shop-page`, `media-page`, `site-settings`, `word-for-today`. Messages with a `collectionSlug` are ignored.
- Accept a message only when `event.origin === window.location.origin` and `event.data.type === "payload-live-preview"` and `event.data.globalSlug` is a string and `event.data.data` is an object.
- Fill-in request: `POST /api/globals/<slug>` with header `X-Payload-HTTP-Method-Override: GET`, `Content-Type: application/json`, body `{ "data": <form data>, "depth": 2 }`, `credentials: "include"`. Debounce about 150 ms per slug.
- Once a message for a slug has arrived, the live copy wins over any later `initialDoc` for that slug.
- Visitors' pages stay prerendered and render no live code. Draft Mode is read only inside `"use cache"` getters (as `src/lib/content.ts` does) or under `<Suspense>`, never at the top of a page.
- Split-text animations (`SplitReveal`, GSAP `SplitText`) are off only when `useFramed()` is true.
- The autosave refresh (`LivePreviewRefresh`) stays.
- Read the relevant guide in `node_modules/next/dist/docs/` before writing Next-specific code (AGENTS.md).
- Comments and test names follow the repo's plain-English style.

## Review Focus

1. **A newly added list row with a picture** (e.g. a new Journey step with an image picked): its path may never have held a populated object, so the id looks unknown-but-not-a-relationship. Expected: the picture appears after one fill-in. Pinned by the store test "asks for a fill-in when the page cannot be drawn" (Task 2) and the wrapper calling `requestFill` on a mapping error (Task 3).
2. **Reordering a list**: populated objects must follow their ids, not their array positions. Pinned in Task 1 ("resolves ids inside arrays after a reorder").
3. **Clearing a required field mid-typing** (empty heading, removed portrait): the preview keeps the last drawable version instead of an error. Pinned in Task 3 (`mapOrKeep`) and by the error boundary.
4. **The autosave refresh arriving while typing continues**: the server's older draft must not overwrite newer typed text. Pinned in Task 2 ("keeps the live copy when a newer initial doc is registered").
5. **Opening the page via the Preview button in a full tab** (no dashboard, no messages): the page must render exactly as the server drew it, with animations. Pinned by the e2e check in Task 5 step 7.

---

## File Structure

- `src/lib/cms/live.ts` (new): pure functions — message check, recording populated objects, resolving form data.
- `src/lib/cms/live-store.ts` (new): the store (subscriptions, debounced fill-in), with its browser dependencies injected.
- `src/components/live/useLive.ts` (new, client): the singleton store, `useLiveGlobal`, `useLiveContent`.
- `src/components/live/LiveBoundary.tsx` (new, client): error boundary that renders a fallback.
- `src/lib/live-content.ts` (new): `"use cache"` draft getters returning raw documents, or `null` for visitors.
- `src/components/views/*View.tsx` (new): one pure view per page, plus `NavbarView`, `FooterView`.
- `src/components/live/*Live.tsx` (new, client): one wrapper per page, plus `NavbarLive`, `FooterLive`.
- Modified: the 6 `page.tsx` files, `Navbar.tsx`, `Footer.tsx`, `SiteShell.tsx`, `SplitReveal.tsx`, `SmoothScroll.tsx` (only if it splits text), `src/lib/cms/queries.ts`.

---

### Task 1: Merge and resolve (`live.ts`)

**Files:**
- Create: `src/lib/cms/live.ts`
- Test: `src/lib/cms/live.test.ts`

**Interfaces:**
- Produces:
  - `type LiveSlug = "home" | "about" | "contact" | "events-page" | "shop-page" | "media-page" | "site-settings" | "word-for-today"`
  - `type LiveMessage = { slug: LiveSlug; data: Record<string, unknown> }`
  - `readLiveMessage(event: { origin: string; data: unknown }, origin: string): LiveMessage | null`
  - `type Populated = Map<string, Record<string, unknown>>` — key `"<path without indexes>|<id>"`, or `"<path>|<relationTo>:<id>"` for polymorphic values
  - `recordPopulated(doc: unknown, into: Populated): void` — records every object that has an `id` and sits under a path, except the root
  - `resolveLive(data: unknown, populated: Populated, previous: unknown): { doc: unknown; unknown: string[] }` — replaces each bare id (number or string) or `{ relationTo, value }` whose path has any entry in `populated`; an id not found is listed in `unknown` and its spot takes the value at the same id in `previous` if there is one, else stays bare

- [ ] **Step 1: Write the failing tests** in `live.test.ts`, using the fixtures in `src/lib/cms/__fixtures__/docs.ts` and a helper `formShaped(doc)` (in the test file) that replaces every populated object below the root with its `id`:
  - `readLiveMessage` returns `{ slug: "about", data }` for a same-origin `payload-live-preview` message with `globalSlug: "about"`; returns `null` for another origin, another `type`, a `collectionSlug` message, a slug outside `LiveSlug`, and a `ready: true` message with no `data`.
  - "round-trips a page": `resolveLive(formShaped(about), recorded(about), about).doc` deep-equals `about` and `unknown` is empty.
  - "resolves ids inside arrays after a reorder": swap two rows of an array that holds pictures in `formShaped(about)`; each resolved row carries its own picture.
  - "lists an id it has not seen and keeps the previous picture there": change one picture id to `999`; `unknown` equals `["<path>|999"]` and that spot equals the picture from `previous`.
  - "leaves numbers in non-relationship fields alone" (e.g. a year or count field stays a number).
- [ ] **Step 2: Run** `npx vitest run src/lib/cms/live.test.ts` — expected FAIL (module not found).
- [ ] **Step 3: Implement** the four exports. Path keys drop numeric segments (`journey.steps.0.image` → `journey.steps.image`). "Previous value at the same id" means: look in `previous` at the same index-free path for an object with that id.
- [ ] **Step 4: Run** the tests — expected PASS.
- [ ] **Step 5: Commit** `feat(cms): merge the dashboard's live form data into a page's documents`.

### Task 2: The store (`live-store.ts`)

**Files:**
- Create: `src/lib/cms/live-store.ts`
- Test: `src/lib/cms/live-store.test.ts`

**Interfaces:**
- Consumes: Task 1's `LiveSlug`, `readLiveMessage`, `recordPopulated`, `resolveLive`.
- Produces:
  - `type LiveStoreDeps = { origin: string; listen(cb: (e: { origin: string; data: unknown }) => void): () => void; fetchFilled(slug: LiveSlug, data: Record<string, unknown>): Promise<unknown>; delayMs?: number }`
  - `createLiveStore(deps: LiveStoreDeps): LiveStore`
  - `interface LiveStore { register(slug: LiveSlug, initialDoc: unknown): void; get(slug: LiveSlug): unknown | undefined; subscribe(cb: () => void): () => void; requestFill(slug: LiveSlug): void }`
  - `fetchFilledFromPayload(slug, data): Promise<unknown>` — the default `fetchFilled`, per Global Constraints.

- [ ] **Step 1: Write the failing tests** with a fake `listen` (captures the callback) and a fake `fetchFilled` (`vi.fn`), and `vi.useFakeTimers()`:
  - "returns nothing until a message arrives", then "returns the resolved document after one" and notifies subscribers once per message.
  - "keeps the live copy when a newer initial doc is registered".
  - "fills in an unknown picture once, after the debounce": two messages with unknown ids 10 ms apart → `fetchFilled` called once after `delayMs` with the latest data; when it resolves, `get` returns the populated picture.
  - "asks for a fill-in when the page cannot be drawn": `requestFill("about")` after a message → one `fetchFilled` call.
  - "ignores a failed fill-in": `fetchFilled` rejects → `get` still returns the last resolved doc, no throw.
  - "starts listening on first subscribe and stops on last unsubscribe".
- [ ] **Step 2: Run** `npx vitest run src/lib/cms/live-store.test.ts` — expected FAIL.
- [ ] **Step 3: Implement.** `register` records populated objects from `initialDoc` (and every later one) but never replaces a live copy. A fill-in answer is recorded with `recordPopulated`, then the latest form data for that slug is resolved again.
- [ ] **Step 4: Run** — expected PASS.
- [ ] **Step 5: Commit** `feat(cms): a store for live form data, filling in unknown pictures in the background`.

### Task 3: React hooks, last-good fallback and the split-text switch

**Files:**
- Create: `src/components/live/useLive.ts`, `src/components/live/LiveBoundary.tsx`
- Modify: `src/lib/cms/live.ts` (add `mapOrKeep`), `src/components/motion/SplitReveal.tsx`, `src/components/motion/SmoothScroll.tsx` (only if it splits text — check first)
- Test: `src/lib/cms/live.test.ts`

**Interfaces:**
- Consumes: Task 2's `createLiveStore`, `fetchFilledFromPayload`; `useFramed` from `src/components/layout/framed.ts`.
- Produces:
  - `mapOrKeep<T>(map: () => T, previous: T | undefined): { value: T; failed: boolean }` (in `live.ts`) — returns `map()`, or `previous` with `failed: true` when it throws; rethrows if there is no `previous`.
  - `useLiveGlobal<T>(slug: LiveSlug, initial: T): T` — registers `initial`, returns the live copy or `initial`; `useSyncExternalStore` with `initial` as the server snapshot.
  - `useLiveContent<T>(slugs: LiveSlug[], map: () => T): T` — keeps the last good `T` in a ref via `mapOrKeep`; on `failed`, calls `requestFill` for each slug once per failure.
  - `<LiveBoundary fallback={ReactNode}>` — class error boundary; renders `fallback` after an error and resets when its `resetKey` prop changes.

- [ ] **Step 1: Write failing tests** for `mapOrKeep`: returns the value; keeps `previous` and reports `failed` when `map` throws (e.g. `toAbout` on a form doc whose hero portrait is `null`); rethrows with no `previous`.
- [ ] **Step 2: Run** — FAIL; **Step 3: implement** `mapOrKeep`; **Step 4: run** — PASS.
- [ ] **Step 5: Implement** `useLive.ts` (`"use client"`; the store is created lazily on first use with `window.addEventListener("message", …)` and `fetchFilledFromPayload`) and `LiveBoundary.tsx`.
- [ ] **Step 6: Split-text switch.** In `SplitReveal`, when `useFramed()` is `true`, skip the `SplitText` split and its animation and render the children as they are. `null` (server and first paint) behaves as today. Apply the same to `SmoothScroll` only if it splits text.
- [ ] **Step 7: Run** `npm run typecheck && npm run lint && npm test` — all pass.
- [ ] **Step 8: Commit** `feat(site): live preview hooks, a last-good fallback, and no split-text animation in the dashboard frame`.

### Task 4: Draft getters for raw documents

**Files:**
- Create: `src/lib/live-content.ts`
- Modify: `src/lib/cms/queries.ts` (extract the raw fetch from `queryAbout` so both use it)
- Test: `src/lib/cms/queries.int.test.ts` (extend)

**Interfaces:**
- Produces, each `"use cache"` + `cacheLife("max")`, returning `null` unless Draft Mode is on (read like `isDraft()` in `content.ts`):
  - `getLiveGlobal<S extends LiveSlug>(slug: S): Promise<GlobalDoc<S> | null>` — `findGlobal({ slug, draft: true, depth: 2 })`. `GlobalDoc<S>` maps each slug to its type in `@/payload-types`.
  - `getLiveAboutBooks(): Promise<P.ShopItem[] | null>` — the same `shop-items` find `queryAbout` uses, with `draft: true`.
  - In `queries.ts`: `queryAboutBooks(payload, draft): Promise<P.ShopItem[]>`, used by `queryAbout` and `getLiveAboutBooks`.

- [ ] **Step 1: Write a failing integration test**: `queryAboutBooks(payload, true)` returns the book documents that `queryAbout` maps (same ids).
- [ ] **Step 2: Run** `npm run test:integration -- queries` — FAIL; **Step 3: implement**; **Step 4: run** — PASS.
- [ ] **Step 5: Commit** `feat(site): draft getters that hand the live preview raw documents`.

### Task 5: About, end to end (checkpoint for the user)

**Files:**
- Create: `src/components/views/AboutView.tsx`, `src/components/live/AboutLive.tsx`
- Modify: `src/app/(site)/about/page.tsx`, `src/lib/cms/map.test.ts`
- Test: `src/e2e/admin-flows.e2e.test.ts` (new `it`)

**Interfaces:**
- Consumes: Tasks 3–4.
- Produces:
  - `AboutView({ about: AboutContent; wordmark: SiteSettings["wordmark"] })` — the six sections exactly as `about/page.tsx` renders them today.
  - `AboutLive({ aboutDoc: P.About; books: P.ShopItem[]; siteDoc: P.SiteSetting })` (client) — `useLiveContent(["about", "site-settings"], () => ({ about: toAbout(liveAbout, books, true), wordmark: toSiteSettings(liveSite).wordmark }))`, rendered inside `<LiveBoundary fallback={<AboutView …first content… />}>`.

- [ ] **Step 1: Write a failing map test**: "toAbout accepts the dashboard's form data" — `toAbout(resolveLive(formShaped(about), recorded(about), about).doc, books, true)` equals `toAbout(about, books, true)`.
- [ ] **Step 2: Run** — FAIL or PASS; if it passes already, keep it as a guard and continue.
- [ ] **Step 3: Implement** `AboutView`, then `page.tsx`: fetch content as now; `const [aboutDoc, siteDoc, books] = await Promise.all([getLiveGlobal("about"), getLiveGlobal("site-settings"), getLiveAboutBooks()])`; render `AboutLive` when all three are non-null, else `AboutView`.
- [ ] **Step 4: Write the e2e test** "Live Preview shows About's hero line as it is typed": remember the published About with `api("/api/globals/about?depth=0")` in the test; open `/admin/globals/about`; get `previewFrame(editor, "/about")`; type ` ${stamp}` at the end of the hero line field; assert `frameShows(frame, stamp)` resolves within 500 ms of the last key, and that no autosave response for `/api/globals/about` finished before it (record response times with `page.on("response")`). Then pick a different picture in an upload field and assert the frame's matching `<img>` `src` changes within 5 s. Restore in `afterAll` with the remembered document via the API, as `originalHome` is restored.
- [ ] **Step 5: Run** `npm run test:e2e -- admin-flows` against the test server (see `vitest.e2e.config.mts`) — the new test passes, and the existing Live Preview tests still pass.
- [ ] **Step 6: Run** `npm run typecheck && npm run lint && npm test` — pass.
- [ ] **Step 7: Check visitors and the full tab.** As a visitor, load `/about` and confirm the RSC payload has no reference to `AboutLive` (`curl -s localhost:3000/about | grep -c AboutLive` → `0`). Open the Preview button's tab and confirm the hero heading still animates in.
- [ ] **Step 8: Commit** `feat(site): the About page follows the dashboard as it is typed`.
- [ ] **Step 9: Stop.** Ask the user to try About in the dashboard before continuing.

### Task 6: Contact and Events pages

**Files:**
- Create: `src/components/views/ContactView.tsx`, `src/components/views/EventsView.tsx`, `src/components/live/ContactLive.tsx`, `src/components/live/EventsLive.tsx`
- Modify: `src/app/(site)/contact/page.tsx`, `src/app/(site)/events/page.tsx`, `src/lib/cms/map.test.ts`

**Interfaces:**
- `ContactView({ content: ContactContent; contact: SiteSettings["contact"]; socials: SocialLink[] })`; `ContactLive({ contactDoc: P.Contact; siteDoc: P.SiteSetting })` follows `contact` and `site-settings`, mapping with `toContact`, `toSiteSettings`, `toSocialLinks`.
- `EventsView({ intro: PageIntro })`; `EventsLive({ eventsDoc: P.EventsPage })` follows `events-page`, mapping with `toPageIntro`.

- [ ] **Step 1:** map tests "toContact / toPageIntro accept the dashboard's form data" (same shape as Task 5 step 1); run.
- [ ] **Step 2:** implement views, wrappers and pages following Task 5's page pattern.
- [ ] **Step 3:** `npm run typecheck && npm run lint && npm test`; then in the dashboard, type into Contact's hero and the Events page intro and see them update in the preview.
- [ ] **Step 4: Commit** `feat(site): the Contact and Events pages follow the dashboard as it is typed`.

### Task 7: Shop and Media pages

**Files:**
- Create: `src/components/views/ShopView.tsx`, `src/components/views/MediaView.tsx`, `src/components/live/ShopLive.tsx`, `src/components/live/MediaLive.tsx`
- Modify: `src/app/(site)/shop/page.tsx`, `src/app/(site)/media/page.tsx`, `src/lib/cms/map.test.ts`

**Interfaces:**
- `ShopView({ content: ShopContent; items: ShopItem[]; contact: SiteSettings["contact"] })` — computes `books`, `courses`, `series`, `jump` as the page does today; `featured = items.find((i) => i.slug === content.featured.slug) ?? books[0]` (replaces the separate `getShopItem` call). `ShopLive({ shopDoc: P.ShopPage; siteDoc: P.SiteSetting; items: ShopItem[] })` follows `shop-page` and `site-settings`, mapping with `toShopContent(doc, true)`.
- `MediaView({ content: MediaPageContent; library: MediaLibrary })`; `MediaLive({ mediaDoc: P.MediaPage; library: MediaLibrary })` follows `media-page`, mapping with `toMediaPage`.

- [ ] **Step 1:** map tests for `toShopContent` and `toMediaPage` with form data; a unit test that the shop view's `featured` choice falls back to the newest book when the featured slug is missing (extract it as `pickFeatured(items, slug)` in `src/lib/shop.ts`).
- [ ] **Step 2:** implement; **Step 3:** typecheck, lint, unit tests, and a manual check in the dashboard for each page.
- [ ] **Step 4: Commit** `feat(site): the Shop and Media pages follow the dashboard as they are typed`.

### Task 8: Home, with Word for Today

**Files:**
- Create: `src/components/views/HomeView.tsx`, `src/components/live/HomeLive.tsx`
- Modify: `src/app/(site)/page.tsx`, `src/lib/cms/map.test.ts`

**Interfaces:**
- `HomeView({ home: HomeContent; teachings: Teaching[]; word: WordForToday; socialLinks: SocialLink[]; fullName: string; timeZone: string; nextEvent: EventItem | null })`.
- `HomeLive({ homeDoc: P.Home; wordDoc: P.WordForToday; siteDoc: P.SiteSetting; nextEvent: EventItem | null })` follows `home`, `word-for-today` and `site-settings`; maps with `toHome`, `toTeachings(doc, true)`, `toWordForToday`, `toSiteSettings`, `toSocialLinks`.

- [ ] **Step 1:** map tests for `toHome`, `toTeachings` and `toWordForToday` with form data.
- [ ] **Step 2:** implement; **Step 3:** typecheck, lint, unit tests; run the existing e2e flows that edit Home (they must still pass); manual check editing Word for Today with the preview on `/`.
- [ ] **Step 4: Commit** `feat(site): the Home page and Word for Today follow the dashboard as they are typed`.

### Task 9: Site settings in the navbar and footer

**Files:**
- Create: `src/components/views/NavbarView.tsx`, `src/components/views/FooterView.tsx`, `src/components/live/NavbarLive.tsx`, `src/components/live/FooterLive.tsx`
- Modify: `src/components/layout/Navbar.tsx`, `src/components/layout/Footer.tsx`, `src/lib/cms/map.test.ts`

**Interfaces:**
- `NavbarView({ site: SiteSettings; eventsMenu: EventsMenuData | undefined })`; move `eventsMenuData` to `src/lib/events.ts` (exported, unchanged) so the client wrapper can call it.
- `NavbarLive({ siteDoc: P.SiteSetting; eventsContent: EventsContent; programmes: EventProgramme[]; nextEvent: EventItem | null })` follows `site-settings`.
- `FooterView({ site: SiteSettings; socials: SocialLink[] })`; `FooterLive({ siteDoc: P.SiteSetting })`.
- `Navbar`/`Footer` stay async server components: they fetch as now plus `getLiveGlobal("site-settings")`, and render the live wrapper when it is non-null.

- [ ] **Step 1:** map tests for `toSiteSettings` and `toSocialLinks` with form data; `Footer.test.ts` keeps passing.
- [ ] **Step 2:** implement; **Step 3:** typecheck, lint, unit tests; manual check: edit the footer line and a nav label in Site settings and see the navbar, footer and the Home hero name update.
- [ ] **Step 4: Commit** `feat(site): Site settings follow the dashboard in the navbar, footer and pages`.

### Task 10: Spec note and full verification

**Files:**
- Modify: `docs/superpowers/specs/2026-12-12-live-preview-design.md` (§1 "Rejected" line and §1 "Out of scope")

- [ ] **Step 1:** Mark the "Rejected: instant, letter-by-letter preview" line and its out-of-scope bullet as replaced by `2026-12-15-instant-live-preview-design.md` for the 8 pages.
- [ ] **Step 2:** Run `npm run typecheck && npm run lint && npm test && npm run test:integration && npm run test:e2e` — all pass.
- [ ] **Step 3:** `npm run build` succeeds, and the build output still lists the 6 page routes as prerendered (same symbols as before this plan).
- [ ] **Step 4: Commit** `docs(spec): instant preview replaces the rejected option for the 8 pages`.
