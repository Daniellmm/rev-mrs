# Rev. Stella ministry website: Live preview while editing — design

**Date:** 2026-12-12
**Status:** Approved in conversation; written spec awaiting review
**Builds on:** `2026-12-10-payload-cms-design.md` (the content dashboard). Section numbers like "Stage 2 §3.4" refer to that spec.

## 1. Purpose

The dashboard will be run by Rev. Stella's assistant, who is not technical. Today they edit a form and press Preview to open the page in a new tab. That works, but the form and the page are never side by side, and the assistant has to remember to save first.

This change puts the real page beside the form and keeps it up to date as they type.

**Success criteria:**
- Opening any page, or any item that appears on a page, shows the form on the left and the real page on the right, without pressing anything.
- About a second after the assistant stops typing, the page beside the form shows the change.
- Nothing reaches the public site until they press **Publish changes**.
- Nothing they type is lost: there is no Save button to forget.
- A half-filled draft never shows an error page in the dashboard. It shows a plain sentence saying what to do, and the page comes back on its own.
- Visitors see no difference, apart from a friendlier page if the site ever fails to load a page.

### Decisions made during design

- **Payload's own Live Preview, refreshed after each save** ("server-side live preview"). The page beside the form is the real page, built by the same server code visitors get, reading the latest draft through Draft Mode. What the assistant sees is exactly what will go live.
  - **Rejected: instant, letter-by-letter preview** (Payload's `useLivePreview`). Every page section would have to become browser code that receives raw dashboard data, so the content logic in `src/lib/cms/map.ts` would exist twice, and visitors would download more JavaScript.
    *Replaced for the 8 pages by `2026-12-15-instant-live-preview-design.md`: a small listener of our own, sharing `map.ts`, sent only in Draft Mode.*
- **Autosave** (the user chose it over keeping the "Save draft" button). Changes save as a draft 0.3 s after the assistant pauses, and the preview refreshes after each one. "Save draft" disappears and "Publish changes" stays.
- **Audio messages keep the "Save draft" button and don't autosave.** An audio message is an upload: it can't be saved until its file is attached, so autosaving a new one would fail. Its Live Preview pane still shows the Media page and refreshes when they press Save draft or Publish.
- **Live Preview opens by default** for everyone, the first time they open a document. The switch to hide it is remembered for each person.
- **Same screens and addresses as the Preview button.** Live Preview uses `previewPathFor`, the same helper the Preview button uses, so the two can never show different pages.
- **Autosaves don't clear the visitors' cache.** They only change drafts, which visitors never see. Publishing clears it as before (Stage 2 §3.3).

### Out of scope

- Instant, letter-by-letter preview (rejected above; since added for the 8 pages by `2026-12-15-instant-live-preview-design.md`).
- Live Preview for Images and Users. Neither is a page, and neither has a Preview button today.
- Other dashboard wording or layout changes, such as the date format.
- The red "Issues" badge from Next's development overlay on `/admin`. It is a development-only prerender notice and needs its own fix.

## 2. What the assistant sees

- **Where it appears:** the same 13 screens that have a Preview button.
  - The 8 pages: Home, About, Contact, Events page, Shop page, Media page, Site settings and Word for Today.
  - Items with their own page: shop items and event programmes.
  - Items that appear on a page: event dates on Home, and video edits and audio messages on Media.
- **The layout:** the form on the left and the page on the right, opened automatically. Payload's toolbar above the page offers **Phone** (375×667), **Tablet** (768×1024) and **Desktop** (1440×900), plus Payload's own "responsive" option. It can also pop the page out into its own window.
- **While typing:** 0.3 s after they pause, the draft saves itself. The status line shows when it was last saved, and the page beside the form refreshes.
- **Going live:** nothing changes on the public site until they press **Publish changes**. Payload keeps updating one autosave version until they publish, so the Versions list doesn't fill up.
- **A half-filled draft:** if a field marked * is empty (for example a new book that has only a heading), the page area shows this text in the site's style: **"This page will appear here once every field marked * is filled in."** The page comes back by itself after the next autosave once the fields are filled.
- **The "Previewing drafts / Exit" pill** doesn't appear inside the dashboard. Exit there would turn off Draft Mode for the whole browser. It still appears when the Preview button opens a full tab.
- **On a laptop screen:** the form gets about half the width, and Payload scales the page down to fit. The assistant can hide the preview or pop it out.

## 3. How it works

### 3.1 Dashboard settings

- **Root `admin.livePreview`** in `src/payload.config.ts`:
  - `collections`: `shop-items`, `event-programmes`, `event-dates`, `video-edits`, `audio-messages`.
  - `globals`: the 8 globals.
  - `url`: `previewUrl(previewPathFor(slug, data))`, where `slug` is the collection's or global's slug from the callback's `collectionConfig` or `globalConfig`. This is the existing `/next/preview?path=…` route: it checks the login, turns on Draft Mode and redirects to the page.
  - `breakpoints`: the three in §2.
  - `openByDefault: true`.
- **Autosave:** `versions.drafts` becomes `{ autosave: { interval: 300 } }` on the 8 globals and on Shop items, Event programmes, Event dates and Video edits. `max` and `maxPerDoc` stay at 20. The wait is the first step of every preview update, so it is kept short (it was 800 at first).
- **No field components in the edit forms.** With `cacheComponents`, Payload wraps the whole dashboard in `<Suspense fallback={null}>`. Each form-state reply carries the form's custom field components, and one that isn't ready the moment React draws hides the whole dashboard, Live Preview included, for up to a second. The accent heading preview under the field was removed for this reason, and a config test keeps every field free of form components (list columns are fine).
- **Audio messages** keep `drafts: true` with no autosave (§1).
- **Database:** autosave adds an `autosave` column to each autosaving version table. Development and the test database get it automatically; production gets it from a new migration, `src/migrations/<timestamp>_live_preview_autosave`, applied with `payload migrate` (Stage 2 §9).
- **Shop item formats** get `required: true`, so the field shows a * like the other required fields and the dashboard sentence in §2 is true for it too. Its own check still runs and still says "Add at least one format.".

### 3.2 On the site

- **Refreshing after a save: `LivePreviewRefresh`** (new, `src/components/layout/LivePreviewRefresh.tsx`).
  - A client component that renders Payload's `RefreshRouteOnSave`, with `refresh` set to `router.refresh` and `serverURL` set to the page's own origin. The dashboard and the site are one app.
  - `PreviewBanner` renders it. That component already renders only in Draft Mode, inside the layout's `<Suspense>`, so the layout doesn't change, visitors never load the refresher, and pages stay prerendered.
  - After every save, the dashboard posts a `payload-document-event` message to the page. The component refreshes, and the server re-renders the page from the latest draft. Draft Mode reads aren't cached (Stage 2 §3.4).
- **Knowing whether the page is in the dashboard.** One small client hook, `useFramed()`, answers `true` (inside a frame: `window.self !== window.top`), `false`, or "not known yet". It is "not known yet" on the server and until the page's script runs, and anything that depends on it renders nothing until then. So neither the pill nor the dashboard sentence can flash in the wrong place.
- **No curtain in the dashboard.** An inline script in the site layout's `<head>` (`markFramedScript`, `src/components/layout/framed-script.ts`) sets `data-framed` on `<html>` before the first paint when the page is framed, and CSS hides the page-transition curtain there. Otherwise it would cover the preview for a second each time it reloads.
- **The pill: `PreviewBanner`.** It shows the pill only when `useFramed()` is `false`. The refresher renders either way, because the dashboard's frame is exactly where it is needed.
- **Error pages.** Both are client components (Next requires it) and share one component, `PageError`, with two messages:

  | Where the error happens | File | Inside the dashboard (framed) | For visitors (not framed) |
  |---|---|---|---|
  | A page, or a list read by a page | `src/app/(site)/error.tsx` (new) | The dashboard sentence in §2. Renders `RefreshRouteOnSave` with `refresh={retry}`, so every save retries the page. | Heading "Something went wrong", text "This page didn't load. Please try again.", and a **Try again** button that calls `retry()`. |
  | The shared layout: Site settings, menu, footer | `src/app/global-error.tsx` (new) | Same as above | Same as above |

  - `global-error.tsx` replaces the root layout when it runs, so it renders its own `<html>` and `<body>` and loads the site's fonts and `globals.css` itself.
  - The `(payload)` dashboard also has a root layout, so its rare root-layout errors show the visitor message too.
- **A shop item with no format can't be shown yet.** The item page's buy panel needs a format, so `toShopItem` in `src/lib/cms/map.ts` refuses an item with none ("Missing format at shop-items/<slug>.formats"), like a missing image. In Draft Mode the shop lists leave it out and its own page shows the dashboard sentence (fix e896c9b). A published item always has a format, so visitors are unaffected.
- **Copy:** the new strings go in `src/content/ui.ts` as `pageErrorUi`, with the other interface words (Stage 2: interface text stays in code):
  - `dashboard`: "This page will appear here once every field marked * is filled in."
  - `heading`: "Something went wrong"
  - `text`: "This page didn't load. Please try again."
  - `retry`: "Try again"

### 3.3 Visitors' cache

`clearTag` in `src/cms/hooks/revalidate.ts` also takes the request. It does nothing when the request is an autosave (`req.searchParams.get("autosave") === "true"`, which is what Payload's autosave sends). Every other save still clears the tag immediately: Publish, Save draft on audio messages, unpublish and delete.

### 3.4 Package

`@payloadcms/live-preview-react`, pinned at exactly **3.95.0**, the same as Payload. It brings `@payloadcms/live-preview` 3.95.0. Install it with npm; no `--force` and no `--legacy-peer-deps`.

### 3.5 Security and production

- **Unchanged:** the `/next/preview` route, its login check and its safe-path check (Stage 2 §3.4).
- **Same origin:** the preview frame comes from the same site as the dashboard. `RefreshRouteOnSave` acts only on messages from that origin.
- **Production:** Draft Mode's cookie is `Secure; SameSite=None`, so production needs HTTPS, as it already does for Preview.

## 4. Files

| File | Change |
|---|---|
| `package.json`, `package-lock.json` | Add `@payloadcms/live-preview-react` 3.95.0 |
| `src/payload.config.ts` | Root `admin.livePreview` |
| `src/cms/globals/*.ts` (8), `src/cms/collections/{ShopItems,EventProgrammes,EventDates,VideoEdits}.ts` | Autosave |
| `src/cms/hooks/revalidate.ts` | Skip clearing on autosave |
| `src/cms/collections/ShopItems.ts`, `src/lib/cms/map.ts`, `src/payload-types.ts` | Formats required; an item with no format can't be shown |
| `src/migrations/*_live_preview_autosave.{ts,json}`, `src/migrations/index.ts` | New migration for the autosave columns |
| `src/components/layout/LivePreviewRefresh.tsx` | New |
| `src/components/layout/useFramed.ts` | New: inside the dashboard's frame or not |
| `src/components/layout/PreviewBanner.tsx` | Renders `LivePreviewRefresh`; hides the pill when framed |
| `src/components/layout/PageError.tsx` | New: the shared error content |
| `src/app/(site)/error.tsx`, `src/app/global-error.tsx` | New |
| `src/content/ui.ts` | `pageErrorUi` |
| `src/app/(payload)/admin/importMap.js` | Regenerated if Payload asks for it |
| `src/e2e/admin-flows.e2e.test.ts` | Live preview flows; the Save-draft flow becomes autosave |
| `README.md` | One paragraph under "Content dashboard": the preview beside the form, autosave, Publish |

## 5. Risks

- **Autosave creates new items immediately.** In Payload 3.95, opening "Create New" on an autosaving collection creates an empty draft at once and opens it. An abandoned one stays in the list marked Draft, and can be deleted there. Visitors never see it, and the lists skip unfinished drafts in Draft Mode (fix e896c9b).
- **Two people editing the same document.** Payload 3 locks a document while someone has it open, so autosave can't overwrite another person's work.
- **Load.** Each autosave writes one version row and triggers one uncached render of one page for the person editing. That is small for one assistant on a VPS.
- **Error-boundary recovery.** The design relies on Next 16.5's `retry()` re-rendering the page once the draft is complete. The end-to-end test in §6 proves it. If it doesn't, the fallback is `router.refresh()` followed by `reset()`.
- **Payload upgrades.** `RefreshRouteOnSave` and the `payload-document-event` message are Payload's public Live Preview API. The package version moves with Payload's.

## 6. Testing and verification

Each test is written first and watched fail.

- **Unit (`npm test`):**
  - Config: the Live Preview collections and globals equal the 13 that have a Preview button. Every Live Preview URL equals that document's Preview URL. Breakpoints and `openByDefault` are as in §3.1.
  - Config: autosave is on everywhere drafts are, except Audio messages.
  - `clearTag`: it skips an autosave request and clears for a normal save.
  - `PageError`: it shows the dashboard sentence when framed, the visitor message with Try again when not, and nothing while that isn't known yet.
  - `PreviewBanner`: the pill renders only when not framed, and the refresher renders in both cases.
- **Integration (`npm run test:integration`):** unchanged; it must still pass.
- **End-to-end (`npm run test:e2e`, on a production build of the test database):**
  - Live update: open Home in the dashboard. The preview frame shows the page. Type a new tagline. Within 10 s the frame shows it, a visitor context still shows the old one, and after Publish the visitor sees it.
  - Half-filled: create a shop item with only a heading. The frame shows the dashboard sentence. Fill in the other required fields, and within 10 s the frame shows the item's page.
  - The existing Save-draft → Preview → Publish flow becomes autosave → Preview → Publish.
- **Then:** lint, typecheck, a production build, and a look at it on the dev server with screenshots of Home and a new shop item, at Desktop and Phone sizes.
