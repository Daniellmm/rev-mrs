# Rev. Stella ministry website: Instant live preview for the 8 pages — design

**Date:** 2026-12-15
**Status:** Approved in conversation; written spec awaiting review
**Builds on:** `2026-12-12-live-preview-design.md` (Live Preview, refreshed after each autosave). Section numbers like "Live preview §3.2" refer to that spec.
**Replaces:** that spec's decision to reject instant, letter-by-letter preview (§1, "Rejected").

## 1. Purpose

Live Preview shows the real page beside the form, but each change goes the long way round: the dashboard waits for a pause, autosaves the draft, tells the page, and the server builds the whole page again. On the development server that took about 7 seconds from the last key (measured 2026-12-15 on the About page). On the live site it is shorter, but it can never be instant.

This change makes the preview follow the form as the assistant types.

**Success criteria:**
- With the form and the preview side by side, each letter typed into a heading, line or paragraph of one of the 8 pages shows in the preview straight away, with no save in between.
- Changing a dropdown, a switch, or adding, removing or reordering a list entry shows straight away too.
- Picking a different picture shows the new picture a moment later (one short request), while everything else keeps updating.
- A half-finished edit never breaks the preview: it keeps showing the last version it could draw.
- Visitors, and the Preview button's full tab, see no difference and download no extra code.

### Decisions made during design

- **Our own small listener, not Payload's `useLivePreview` hook.** Payload's hook posts the whole form to the server on every keystroke to fill in pictures and links, and redraws only when that answers. It also keeps one shared copy of the data for the whole page, which muddles pages built from several documents (Home shows Home, Site settings and Word for Today). The listener merges in the browser and only asks the server about a picture or item it has not seen.
- **The page-building code is shared, not copied.** `src/lib/cms/map.ts` is plain code with no server parts, and the page sections draw whatever they are given without fetching. Each page's sections move into a "view" component that both the server (for visitors) and the live wrapper (in the preview) use.
- **The 8 pages first.** Home, About, Contact, Events page, Shop page, Media page, Site settings and Word for Today. The collection items (shop items, event programmes, event dates, video edits, audio messages) come in a later change: each sits inside a list on another page, which needs more work.
- **Split-text animations are off inside the dashboard frame.** Headings that rise in line by line or letter by letter are cut apart by GSAP's SplitText, which would fight React over the text as it changes. Inside the frame they show without the split animation; every other animation still plays. Outside the frame nothing changes.
- **The autosave refresh stays** as a backstop (Live preview §3.2). It still catches anything the listener cannot draw, and fields filled in by hooks on save.

### Out of scope

- Instant preview for the 5 collections (the second change, see above).
- Images and Users, which have no preview.
- Faster autosaves or page builds on the server.
- Any change to what visitors see.

## 2. What the assistant sees

- **Typing:** the words appear in the preview as they are typed.
- **Lists, dropdowns, switches:** the preview changes as soon as the form does.
- **Pictures:** a picture already on the page swaps in at once. A newly uploaded or newly picked picture takes a moment, during which that one spot keeps its previous picture.
- **A half-finished edit:** if a required picture is removed or a field is emptied in a way the page cannot draw, the preview keeps showing the last version it could draw. Once the edit is complete it catches up. The autosave refresh still shows the friendly "fill in every field marked *" page from Live preview §2 when the saved draft cannot be drawn either.
- **Headings that normally rise in letter by letter** simply appear in the dashboard preview. They still animate on the site and in the Preview button's tab.
- **Site settings** (name, wordmark, nav links, footer line, scripture, phone, email, office) update the navbar and footer, and the parts of the page that show them, as they are typed.

## 3. How it works

### 3.1 The listener (`LivePreviewProvider`)

- A client component, rendered by the site layout **only in Draft Mode**, around the page. Outside Draft Mode it is not rendered, so its code is never sent to visitors.
- It listens for `message` events of type `payload-live-preview` (sent by the dashboard's Live Preview window on every form change, carrying `globalSlug`, `collectionSlug` and the whole form as `data`).
- It accepts a message only if its `origin` is the page's own origin, as Payload's `isLivePreviewEvent` does.
- It keeps the latest form data per global slug. Only globals are handled in this change; messages with a `collectionSlug` are ignored.
- Hook for consumers: `useLiveGlobal(slug, initialDoc)` returns the latest resolved document for `slug`, or `initialDoc` until a message for `slug` has arrived. Once one has, the live copy wins over any newer `initialDoc` from an autosave refresh, because the form is always at least as new as the last save.

### 3.2 Merging and resolving pictures and links

The dashboard sends relationships and uploads as bare ids. The page loaded them populated (depth 2).

- **Known values:** on mount, the listener walks each `initialDoc` and records every populated object it finds under a key of *field path with array indexes removed* plus *id* (for example `story.pictures` + `42`). When a message arrives, every bare id (or `{ relationTo, value }` pair) whose key is known is replaced with the recorded object, at any depth.
- **Unknown values:** if any id is unknown, the listener asks Payload to fill in the document. It uses Payload's own endpoint (the one `useLivePreview` calls): `POST /api/globals/<slug>` with the header `X-Payload-HTTP-Method-Override: GET` and the body `{ data, depth: 2 }`, sent with the login cookie. Requests are debounced (about 150 ms) so several picks become one. The answer's populated objects go into the record, and the current form data is resolved again.
- **Until it answers,** an unresolved spot keeps the value it had in the last resolved document, so a picture never blinks to nothing.
- **A failed request** is ignored: the spot keeps its old value, and the autosave refresh corrects it.
- The merge and resolve logic is plain functions in `src/lib/cms/live.ts`, separate from React, so it can be unit tested.

### 3.3 Views and live wrappers

For each of the 6 page routes:

- **View:** a component that takes the mapped content (the types in `src/content/types.ts`) and draws the page's sections. It does no fetching. Example: `AboutView({ about, site })` draws `AboutHero`, `Story`, `BigQuote`, `Journey`, `BooksSlider` and `ClosingCta`, exactly as `about/page.tsx` does today.
- **Visitors:** `page.tsx` fetches the content through `src/lib/content.ts` as now, and renders the view.
- **Draft Mode:** `page.tsx` fetches the raw draft documents instead (new raw getters next to the existing queries, which they reuse) and renders a live wrapper, for example `AboutLive({ aboutDoc, books, siteDoc })`. The wrapper is a client component that calls `useLiveGlobal` for each global it shows, maps them with the functions in `map.ts`, and renders the same view.
- **Last good version:** the wrapper maps inside `try`/`catch`. If mapping throws, it renders the last mapped content that worked (the server's first one at worst). An error boundary around the view does the same for an error while drawing.
- **No flash on load:** the wrapper's first render uses the same documents the server mapped, so it matches the server's HTML.

Which globals each route follows:

| Route | Globals |
|---|---|
| `/` | `home`, `word-for-today`, `site-settings` |
| `/about` | `about`, `site-settings` |
| `/contact` | `contact`, `site-settings` |
| `/events` | `events-page`, `site-settings` |
| `/shop` | `shop-page`, `site-settings` |
| `/media` | `media-page`, `site-settings` |

Other data on those pages (shop items, event dates, teachings, video edits, audio messages) is passed in from the server as it is today and refreshes with the autosave refresh.

### 3.4 Site settings in the navbar and footer

- `Navbar` and `Footer` are split the same way: the async server component fetches, and a view draws.
- In Draft Mode they render a small live wrapper that follows `site-settings` with `useLiveGlobal` and maps it with `toSiteSettings` and `toSocialLinks`. The events menu data stays as fetched by the server.
- Page wrappers follow `site-settings` too (table above), so the name, wordmark and contact details in page sections update as well.

### 3.5 Split-text animations in the frame

- `SplitReveal`, and any other component using GSAP `SplitText` (found by searching for `SplitText`), render their children unsplit and unanimated when `useFramed()` is true.
- Animations that only move or fade elements are left alone.

### 3.6 Map functions

Live data skips the hooks Payload runs on save (for example the title and slug filled in from the heading). The map functions already fall back for these (`titleOf`, `slugOf`). Each map function used by a live wrapper is checked against form-shaped data (bare ids resolved, hook-filled fields missing) by the unit tests in §5.

## 4. Order of work

1. `src/lib/cms/live.ts` (merge, record, resolve), `LivePreviewProvider` and `useLiveGlobal`, and the split-text switch.
2. **About**, end to end. The user tries it before the rest goes ahead.
3. Contact, then the Events, Shop and Media pages.
4. Home, with Word for Today.
5. Site settings: navbar, footer and the page uses.
6. Mark the "Rejected" line in `2026-12-12-live-preview-design.md` §1 as replaced by this spec.

## 5. Testing

- **Unit (`live.test.ts`):** merging a message into a document; replacing known ids at any depth, including inside arrays after a reorder; collecting unknown ids; keeping the previous value of an unresolved spot; ignoring messages from another origin, of another type, or for another global.
- **Unit (map functions):** each of the 8 globals' map functions accepts its form-shaped document.
- **Unit (wrappers):** a wrapper falls back to the last good content when mapping throws.
- **End to end (extends the Live Preview flows):** on About, type into the hero line in the dashboard and check that the preview shows it within 500 ms with no autosave request finished in between; pick a different picture and check that it arrives. The test restores the field by typing its original text back, never by selecting all and deleting.
- **Existing tests** for visitors' pages and the current Live Preview flows keep passing unchanged.

## 6. Risks

- **The dashboard's message format is Payload's internal detail** (`payload-live-preview`, `reduceFieldsToValues`). A Payload upgrade could change it. The unit tests pin the shape we rely on, and the autosave refresh still works if the listener stops receiving messages.
- **Form data differs from saved data** in places (hook-filled fields, default values not yet applied). Covered by the map-function tests in §5 and by the last-good fallback.
- **More client code in Draft Mode.** Only in the preview; visitors' pages are unchanged.
