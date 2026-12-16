# Events Pages Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the "Coming soon" placeholders on `/events` and `/events/[slug]` with real pages built from Event dates and Event programmes, and add the dashboard fields those pages need.

**Architecture:** New optional fields on the `event-dates` and `event-programmes` collections, plus a `labels` group on the `events-page` global. A Postgres migration adds them. The new fields flow through the existing mappers (`src/lib/cms/map.ts`) into the site types (`src/content/types.ts`). Pure date helpers in `src/lib/events.ts` pick, group and format upcoming dates. Server-rendered section components draw the two pages. One client component, `RegisterButton`, holds all registration behaviour, ready for the church API later.

**Tech Stack:** Next.js (this repo's version; read `node_modules/next/dist/docs/` before touching routing or caching APIs, per AGENTS.md), Payload 3.95 with Postgres, Tailwind, GSAP motion components already in the repo, Vitest (unit, integration and e2e configs).

**Spec:** `docs/superpowers/specs/2026-12-16-events-pages-design.md`

## Global Constraints

- Every new dashboard field is optional, except `registration` (required, default `none`) and the `labels` texts (required, seeded with defaults).
- Admin descriptions are written for a non-technical editor, in the same plain voice as the existing ones. Copy the wording from spec §2.1–2.3.
- The site time zone is `siteUi.timeZone` (`"Africa/Lagos"`), read through `getSiteSettings().timeZone` in pages.
- A section with no content isn't rendered: no empty headings.
- Motion uses only the existing `Reveal`, `SplitReveal` and `Photo` (they already respect reduced motion).
- Placeholder seed content stays marked `// PLACEHOLDER CONTENT` as it is now.
- Commit messages follow the repo's style (`feat(cms): …`, `feat(site): …`), ending with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- The dev server must be restarted after CMS edits before checking site pages (Payload + Turbopack hot reload breaks pages until restart).

## Review Focus

1. **A multi-day event that has started but not ended.** It should still be listed and still be "next". → Test in Task 3 (`upcomingEvents` keeps an event whose `endsAt` is after now).
2. **An event near midnight UTC on a month boundary.** It should be grouped in the Lagos month, not the UTC month. → Test in Task 3 (`groupByMonth`).
3. **A programme saved before this change (no `about`/`faqs`/`gallery`, `null`s from the DB).** Its page should render with those sections hidden and not throw. → Test in Task 2 (mapper defaults to `[]`).
4. **An event date saved before this change (`registration` null).** It should be treated as `"none"` and show no button. → Test in Task 2.
5. **An end time set before the start time.** The dashboard should refuse it with the message from the spec. → Test in Task 1 (`endsAfterStart`).

---

### Task 1: Dashboard fields and migration

**Files:**
- Modify: `src/cms/collections/EventDates.ts`, `src/cms/collections/EventProgrammes.ts`, `src/cms/globals/EventsPage.ts`, `src/cms/validation.ts`
- Create: `src/migrations/<timestamp>_events_pages.ts` (+ `.json`), registered in `src/migrations/index.ts` by the generator
- Regenerate: `src/payload-types.ts`
- Test: `src/cms/validation.test.ts`

**Interfaces:**
- Produces: `endsAfterStart(endsAt: Text, startsAt: Text): Verdict` in `src/cms/validation.ts`.
- Produces: the payload types `P.EventDate` with `endsAt?: string | null`, `endsAt_tz`, `venue?: string | null`, `description?: string | null`, `registration: "none" | "soon" | "open"`; `P.EventProgramme` with `about?: string | null`, `faqs?: { question: string; answer: string; id?: string | null }[] | null`, `gallery?: (number | P.Image)[] | null`; `P.EventsPage` with `labels: { nextUp; upcoming; gatherings; about; programmeDates; faqs; gallery; register; registrationSoon; viewProgramme }` (all `string`).

- [ ] **Step 1: Write the failing tests** in `validation.test.ts`, `describe("endsAfterStart")`:
  - `endsAfterStart(null, "2027-06-19T08:00:00.000Z")` → `true`
  - `endsAfterStart("", "2027-06-19T08:00:00.000Z")` → `true`
  - `endsAfterStart("2027-06-21T16:00:00.000Z", "2027-06-19T08:00:00.000Z")` → `true`
  - `endsAfterStart("2027-06-19T08:00:00.000Z", "2027-06-19T08:00:00.000Z")` → `"It must end after it starts."`
  - `endsAfterStart("2027-06-18T08:00:00.000Z", "2027-06-19T08:00:00.000Z")` → `"It must end after it starts."`
  - `endsAfterStart("2027-06-21T16:00:00.000Z", null)` → `true` (the start's own required rule reports that)
- [ ] **Step 2: Run and see them fail.** Run `npx vitest run src/cms/validation.test.ts`. Expected: FAIL, `endsAfterStart` is not exported.
- [ ] **Step 3: Implement `endsAfterStart`.** Compare with `Date.parse`.
- [ ] **Step 4: Run and see them pass.** Same command. Expected: PASS.
- [ ] **Step 5: Add the fields** exactly as spec §2.1–2.3:
  - **EventDates:**
    - `endsAt`: `dayAndTime`, `timezone: true`, `validate: (v, { siblingData }) => endsAfterStart(v, siblingData.startsAt)`.
    - `venue` (text) and `description` (textarea).
    - `registration`: select, `required: true`, `defaultValue: "none"`.
    - `registration` goes into `defaultColumns`.
  - **EventProgrammes:**
    - after `image`, add `about` with `textareaField` from `@/cms/fields/text`, made optional. Check that helper's signature; if it has no optional form, use a plain `{ type: "textarea" }`.
    - `faqs` (array, label "Good to know", `labels: { singular: "Question", plural: "Questions" }`).
    - `gallery` (upload, `relationTo: "images"`, `hasMany: true`).
  - **EventsPage:**
    - a group `labels` with label "Words on the pages". Each of the 10 texts is `required` with `defaultValue` set to its spec §2.3 seed value.
    - update the `comingSoon` and `programmeComingSoon` descriptions to "Shown on the Events page when there are no upcoming dates." and "Shown on a programme's page when it has no upcoming dates."
- [ ] **Step 6: Generate the migration and types.** Run `npm run db:up && npm run payload migrate:create events_pages && npm run generate:types`.
  - Expected: a new migration file, and `src/payload-types.ts` containing `registration: 'none' | 'soon' | 'open'` and `labels: {`.
  - Open the migration. Every `ADD COLUMN … NOT NULL` (on `events_page`, `_events_page_v` and `event_dates`) must carry a `DEFAULT`. Where the generator left one out, add the default from spec §2.3 (or `'none'`) by hand, so existing rows migrate.
- [ ] **Step 7: Apply the migration.** Run `npm run payload migrate`. Expected: "Done" with no errors.
- [ ] **Step 8: Check the whole suite.** Run `npm run typecheck && npm test`.
  - Typecheck will fail in `src/lib/cms/__fixtures__/docs.ts` where the fixtures build `P.EventDate` and `P.EventsPage`. Add `registration: "none"` to `eventWith`, and `labels` (the §2.3 values) to `eventsPage`.
  - Expected: both commands pass.
- [ ] **Step 9: Commit.** `feat(cms): event dates get an end, venue, description and registration; programmes get About, Good to know and a gallery`

### Task 2: Site types and mappers

**Files:**
- Modify: `src/content/types.ts`, `src/content/ui.ts`, `src/lib/cms/map.ts`, `src/lib/cms/__fixtures__/docs.ts`, `src/cms/seed/data/events.ts` (types only, see Step 5), `src/lib/events.test.ts` (`ev()` helper)
- Test: `src/lib/cms/map.test.ts`

**Interfaces:**
- Consumes: the payload types from Task 1.
- Produces, in `src/content/types.ts`:
  - `Registration = "none" | "soon" | "open"`
  - `EventItem` gains `endsAt?: string`, `venue?: string`, `description?: string`, `registration: Registration`
  - `Faq = { question: string; answer: string }`
  - `EventProgramme` gains `about: string[]`, `faqs: Faq[]`, `gallery: ImageAsset[]`
  - `EventsLabels` (the 10 keys from spec §3.1); `EventsContent` gains `labels: EventsLabels`
- Produces, in `src/content/ui.ts`: `eventsUi.registerNote = "Registration for this gathering will open here shortly. Please check back soon."` (the Register dialog's text, §6) and `eventsUi.registerClose = "Close"`.

- [ ] **Step 1: Write the failing tests** in `map.test.ts` `describe("events")`:
  - `toEventItem(eventWith(programme), false)` gives `registration: "none"`, and has no `endsAt`, `venue` or `description` properties.
  - `toEventItem({ ...eventWith(null), endsAt: "2027-03-15T15:00:00.000Z", venue: "Bethel Hall", description: "Three days.", registration: "open" }, false)` matches those four values.
  - `toEventItem({ ...eventWith(null), venue: "", description: "", registration: null as never }, false)` has no `venue` and no `description`, and gives `registration: "none"`.
  - `toEventProgramme({ ...programme, about: null, faqs: null, gallery: null })` gives `{ about: [], faqs: [], gallery: [] }`.
  - `toEventProgramme({ ...programme, about: "One.\n\n  Two.  ", faqs: [{ id: "a", question: "Q?", answer: "A." }], gallery: [img(20, "g1.jpg")] })` gives `about: ["One.", "Two."]`, `faqs: [{ question: "Q?", answer: "A." }]`, and a gallery of length 1 with `src` `"/api/images/file/g1.jpg"`.
  - `toEventProgramme({ ...programme, gallery: [7] })` throws `"Missing image at event-programmes/back-to-bethel-retreat.gallery[0]"`.
  - Update the existing `toEventsContent` test: its expected value gains `labels` equal to the fixture's `labels`.
- [ ] **Step 2: Run and see them fail.** Run `npx vitest run src/lib/cms/map.test.ts`. Expected: the new assertions FAIL.
- [ ] **Step 3: Implement.**
  - Add the types and the `eventsUi` keys.
  - Update `toEventItem`: empty strings and null become absent properties; `registration` defaults to `"none"`.
  - Update `toEventProgramme`: `about` through `splitParagraphs`, `faqs` without the row `id`, and `gallery` through `toImages(doc.gallery, \`event-programmes/${slugOf(doc)}.gallery\`)`.
  - Update `toEventsContent` to map `labels`.
- [ ] **Step 4: Run and see them pass.** Same command. Expected: PASS.
- [ ] **Step 5: Fix the typecheck.** Run `npm run typecheck`. It fails wherever an `EventItem` or `EventProgramme` literal is built:
  - `src/cms/seed/data/events.ts`: add `registration: "none"` to each event, and `about: [], faqs: [], gallery: []` to each programme. Real placeholder content comes in Task 4.
  - `src/lib/events.test.ts` `ev()`: add `registration: "none"`.
  - Expected: typecheck passes and `npm test` passes.
- [ ] **Step 6: Commit.** `feat(site): event dates and programmes carry their new details from the dashboard`

### Task 3: Upcoming-date helpers and getter

**Files:**
- Modify: `src/lib/events.ts`, `src/lib/events.test.ts`
- Rename: `src/lib/next-event.ts` → `src/lib/upcoming-events.ts`, and `src/lib/next-event.test.ts` → `src/lib/upcoming-events.test.ts` if that test targets the getter. Update the imports in `src/app/(site)/page.tsx` and `src/components/layout/Navbar.tsx`.

**Interfaces:**
- Consumes: `EventItem` from Task 2.
- Produces, in `src/lib/events.ts`:
  - `upcomingEvents(events: EventItem[], now: Date): EventItem[]`
  - `groupByMonth(events: EventItem[], timeZone: string): { key: string; label: string; events: EventItem[] }[]`
  - `formatEventRange(startsAt: string, endsAt: string | undefined, timeZone: string): string`
  - `programmeEvents(events: EventItem[], slug: string): EventItem[]`
  - `selectNextEvent(events, now)` keeps its signature, now `upcomingEvents(events, now)[0] ?? null`
- Produces, in `src/lib/upcoming-events.ts`: `getUpcomingEvents(): Promise<EventItem[]>` and `getNextEvent(): Promise<EventItem | null>`.

- [ ] **Step 1: Write the failing tests** in `events.test.ts`, with `now = 2027-01-01T00:00:00Z` and `tz = "Africa/Lagos"`. Give `ev()` an optional `endsAt` argument.
  - **`upcomingEvents`:**
    - sorts by start;
    - drops an event whose start is before now and that has no end;
    - **keeps** an event that started `2026-12-31T08:00:00Z` with `endsAt` `2027-01-02T16:00:00Z`;
    - drops one whose `endsAt` is before now;
    - skips an invalid `startsAt`.
  - **`selectNextEvent`:** the existing tests still pass, and a new one returns the multi-day event above as next.
  - **`groupByMonth`:**
    - three events in March, March and June 2027 give keys `["2027-03", "2027-06"]` and labels `["March 2027", "June 2027"]`, with the events in order;
    - an event at `2027-05-31T23:30:00Z` falls in key `"2027-06"` (Lagos is UTC+1).
  - **`formatEventRange`:**
    - `("2027-03-13T09:00:00Z", undefined, tz)` → `"Sat 13 Mar 2027 · 10:00"`
    - `("2027-03-13T09:00:00Z", "2027-03-13T15:00:00Z", tz)` → `"Sat 13 Mar 2027 · 10:00"`
    - `("2027-06-19T08:00:00Z", "2027-06-21T15:00:00Z", tz)` → `"Sat 19 – Mon 21 Jun 2027"`
    - `("2027-06-30T08:00:00Z", "2027-07-02T15:00:00Z", tz)` → `"Wed 30 Jun – Fri 2 Jul 2027"`
    - `("2027-12-31T08:00:00Z", "2028-01-02T15:00:00Z", tz)` → `"Fri 31 Dec 2027 – Sun 2 Jan 2028"`
    - The en dash has spaces on both sides; the time is 24-hour in the site's zone.
  - **`programmeEvents`:** keeps only events whose `programme === slug`, in input order.
- [ ] **Step 2: Run and see them fail.** Run `npx vitest run src/lib/events.test.ts`. Expected: FAIL on the new exports.
- [ ] **Step 3: Implement the four helpers.**
  - Build the date parts with `Intl.DateTimeFormat("en-GB", { …, timeZone }).formatToParts`, as `formatEventDate` does.
  - Compare days and months by their zoned parts, not by UTC.
  - Make `selectNextEvent` delegate to `upcomingEvents`.
- [ ] **Step 4: Run and see them pass.** Same command. Expected: PASS.
- [ ] **Step 5: Rename the getter file.**
  - `git mv src/lib/next-event.ts src/lib/upcoming-events.ts`.
  - Add `getUpcomingEvents` with the same `"use cache"`, `cacheLife("hours")` and `cacheTag(...)` as the current `getNextEvent`, returning `upcomingEvents(dates, new Date())`.
  - `getNextEvent` becomes `(await getUpcomingEvents())[0] ?? null`.
  - Update the two imports.
- [ ] **Step 6: Run the checks.** Run `npm run typecheck && npm test`. Expected: PASS.
- [ ] **Step 7: Commit.** `feat(site): upcoming dates stay listed until they end, grouped by month in Lagos time`

### Task 4: Placeholder content in the seed

**Files:**
- Modify: `src/cms/seed/data/events.ts`, `src/cms/seed/seed.ts`, `src/cms/seed/seed.int.test.ts`, `src/lib/cms/queries.int.test.ts`

**Interfaces:**
- Consumes: types from Task 2; fields from Task 1.
- Produces: `eventsContent.labels` in the seed data, holding the spec §2.3 values. Task 7's e2e relies on Back to Bethel Retreat having non-empty `about`.

- [ ] **Step 1: Write the placeholder data.**
  - **Programmes:** each gets two `about` paragraphs, two or three `faqs` ("Who should attend?", "What should I bring?", "Does it cost anything?"), and a `gallery` of three images taken from the existing `/images/placeholders/` assets.
  - **Events:**
    - each gets a `venue` and a one-sentence `description`;
    - `registration` is `"open"` for Arise & Shine, `"soon"` for Women of Purpose and `"none"` for A Night of Worship;
    - Women of Purpose gets `endsAt: "2027-06-21T16:00:00+01:00"`.
  - **`eventsContent`:** gets `labels`.
- [ ] **Step 2: Write the failing tests.**
  - `seed.int.test.ts`:
    - the event-date tuple compares `[title, startsAt, endsAt, location, venue, description, registration, programme]`;
    - the programme comparison now includes `about`, `faqs` and `gallery.length`;
    - the events content compares `labels`.
  - `queries.int.test.ts`: `queryEventsContent` returns `labels.nextUp === "Next up"`, and `queryEventProgrammes` returns a programme with `faqs.length > 0`.
- [ ] **Step 3: Run and see them fail.** Run `npm run test:integration -- src/cms/seed src/lib/cms/queries.int.test.ts`. Expected: FAIL on the new fields.
- [ ] **Step 4: Write the new fields.** In `seed.ts`, `createProgrammes` writes `about: joinParagraphs(...)`, `faqs` and `gallery: programme.gallery.map(imageId)`; `createEventDates` writes the new fields with `endsAt_tz: timeZone` when `endsAt` is set; the events-page seed writes `labels`. Also add every gallery image to the `visit([...])` list so the seed uploads them.
- [ ] **Step 5: Run and see them pass.** Same command. Expected: PASS.
- [ ] **Step 6: Commit.** `feat(cms): placeholder details, questions and photos for every programme and date`

### Task 5: Register button and shared event pieces

**Files:**
- Create: `src/components/events/RegisterButton.tsx` (client), `src/components/events/EventMeta.tsx` (server), `src/components/events/RegisterButton.test.ts`

**Interfaces:**
- Consumes: `Registration`, `EventsLabels`, `eventsUi.registerNote` and `eventsUi.registerClose` (Task 2); `formatEventRange` (Task 3); `useDialog` from `src/components/ui/use-dialog.ts`; `Button` from `src/components/ui/Button.tsx`.
- Produces:
  - `RegisterButton({ registration, labels, eventTitle }: { registration: Registration; labels: Pick<EventsLabels, "register" | "registrationSoon">; eventTitle: string })`.
  - `registerState(registration: Registration): "hidden" | "soon" | "open"`, exported for the test.
  - `EventMeta({ event, timeZone, className? })`: a `<time dateTime={startsAt}>` with `formatEventRange`, then `location`, then `venue` when set, separated by `·`.

- [ ] **Step 1: Write the failing test.** `registerState("none") === "hidden"`, `registerState("soon") === "soon"`, `registerState("open") === "open"`, and an unknown value (`"x" as never`) gives `"hidden"`.
- [ ] **Step 2: Run and see it fail.** Run `npx vitest run src/components/events`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - `"soon"` renders a small uppercase tag with `labels.registrationSoon` (the `SectionLabel`-like style).
  - `"open"` renders a `Button` with `labels.register`. Clicking it opens a `role="dialog"` `aria-modal="true"` panel, labelled by a heading with `eventTitle`, holding `eventsUi.registerNote` and a close button. It uses `useDialog(panelRef, close)` and returns focus to the trigger on close.
  - Put a one-line comment at the top: this is the only place registration lives; the church API replaces the dialog.
- [ ] **Step 4: Run and see it pass.** Same command. Expected: PASS.
- [ ] **Step 5: Commit.** `feat(site): a Register button that waits for the church's events API`

### Task 6: `/events` page

**Files:**
- Create in `src/components/sections/events/`: `NextUp.tsx`, `UpcomingList.tsx`, `ProgrammeCards.tsx`
- Modify: `src/components/views/EventsView.tsx`, `src/components/live/EventsLive.tsx`, `src/app/(site)/events/page.tsx`

**Interfaces:**
- Consumes: `getUpcomingEvents` (Task 3), `getEventProgrammes`, `getEventsContent`, `getSiteSettings`, `getPageIntro` (existing); `RegisterButton`, `EventMeta` (Task 5); `groupByMonth`, `eventHref`, `programmeHref` (Task 3 / existing).
- Produces: `EventsView({ intro, content, upcoming, programmes, timeZone }: { intro: PageIntro; content: EventsContent; upcoming: EventItem[]; programmes: EventProgramme[]; timeZone: string })`. `EventsLive` takes `{ eventsDoc, upcoming, programmes, timeZone }`.

- [ ] **Step 1: Build the three sections** as spec §4.
  - **`NextUp`** (dark, the `bg-ink text-paper` styling used by the Home hero):
    - a two-column layout from `md:` up, stacked on phones;
    - the `nextUp` label, an `<h2>` title, `EventMeta`, the description, `RegisterButton`, and a `viewProgramme` link when `event.programme` is set.
  - **`UpcomingList`** (the `paper` section style):
    - an `<h2>` with `labels.upcoming`;
    - per month, an `<h3>` with the month label and a `<ul>` of rows;
    - each row has `EventMeta`, the title (a `Link` to `programmeHref` when it has a programme), location and description, with `RegisterButton` on the right from `md:` up.
  - **`ProgrammeCards`:**
    - an `<h2>` with `labels.gatherings`;
    - a grid of cards (one column on phones, two from `md:`, four from `xl:`), each with `Photo`, `AccentHeading parts={heading}`, `short` and `blurb`;
    - each card is a `Link` to `programmeHref(slug)`.
- [ ] **Step 2: Wire up `EventsView`.**
  - It renders `PageHero`.
  - If `upcoming.length === 0`, it renders `ComingSoon text={intro.comingSoon}`. Otherwise it renders `NextUp event={upcoming[0]}`, plus `UpcomingList events={upcoming.slice(1)}` when that slice is non-empty.
  - Then `ProgrammeCards` when `programmes.length > 0`.
- [ ] **Step 3: Update `EventsLive` and the page.**
  - `EventsLive` maps the live doc with both `toPageIntro` and `toEventsContent` inside `useLiveContent`, and passes `upcoming`, `programmes` and `timeZone` through unchanged.
  - `page.tsx` fetches everything with `Promise.all` and passes the props.
- [ ] **Step 4: Run the checks.** Run `npm run typecheck && npm run lint && npm test`. Expected: PASS.
- [ ] **Step 5: Look at the page.** Run `npm run seed` (if the DB isn't seeded with Task 4 data), restart `npm run dev`, then open `/events` at 375px and 1440px wide.
  - Expected: Next up shows Arise & Shine with a Register button, and its dialog opens and closes with Esc.
  - Expected: Upcoming lists June and October 2027, and Women of Purpose shows "Sat 19 – Mon 21 Jun 2027" with "Registration opens soon".
  - Expected: four programme cards.
- [ ] **Step 6: Commit.** `feat(site): the Events page lists the next gathering, every upcoming date and the programmes`

### Task 7: Programme pages, e2e and README

**Files:**
- Create in `src/components/sections/events/`: `ProgrammeAbout.tsx`, `ProgrammeDates.tsx`, `Faqs.tsx`, `Gallery.tsx`
- Modify: `src/app/(site)/events/[slug]/page.tsx`, `src/e2e/admin-flows.e2e.test.ts`, `README.md`

**Interfaces:**
- Consumes: `getUpcomingEvents`, `programmeEvents` (Task 3); `RegisterButton`, `EventMeta` (Task 5); `EventsContent.labels`, `programmePage` (Task 2).

- [ ] **Step 1: Write the failing e2e test** in `admin-flows.e2e.test.ts`:
  - **Name:** `"a programme's About shows on its page, and clearing it hides the section"`.
  - **Steps:** read `back-to-bethel-retreat` through the API and keep its `about` for `afterAll` to restore. As the editor, open its admin page, type `Stamped about ${stamp}` into `#field-about`, and press `#action-save`. As a visitor, load `/events/back-to-bethel-retreat`.
  - **Expect:** `#main` contains the stamp, and the page has `[data-section="programme-about"]`.
  - **Then:** clear `#field-about`, save, and reload. Expect no `[data-section="programme-about"]`.
- [ ] **Step 2: Run and see it fail.** Run `npm run test:e2e -- -t "About shows"` (needs the e2e server per the existing e2e setup). Expected: FAIL, the selector isn't found.
- [ ] **Step 3: Build the four sections** as spec §5. Each section's root has `data-section="programme-about" | "programme-dates" | "programme-faqs" | "programme-gallery"`.
  - **`ProgrammeAbout`:** `<h2>` `labels.about` plus paragraphs. Returns `null` when `about` is empty.
  - **`ProgrammeDates`:** `<h2>` `labels.programmeDates`, then each date with `EventMeta`, its description and `RegisterButton`, or the `programmePage.comingSoon` text when there are none.
  - **`Faqs`:** `<h2>` `labels.faqs`, then one native `<details>`/`<summary>` per question, with a rotating plus icon done in CSS only. Returns `null` when empty.
  - **`Gallery`:** `<h2>` `labels.gallery`, then a `grid-cols-2 md:grid-cols-3` grid of `Photo`s (`sizes="(min-width: 768px) 33vw, 50vw"`, aspect `4/3`). Returns `null` when empty.
- [ ] **Step 4: Update the programme page.**
  - The `EventProgramme` component also fetches `getUpcomingEvents()` and `getSiteSettings()`.
  - `PageHero` is passed `comingSoon: ""`.
  - The page renders About, Dates, Faqs and Gallery, then a closing `Button` with `programmePage.cta` in a `paper` section, replacing `ComingSoon`.
- [ ] **Step 5: Run the e2e and the checks.** Run `npm run test:e2e -- -t "About shows"`, then `npm run typecheck && npm run lint && npm test`. Expected: PASS.
- [ ] **Step 6: Update the README.** Replace the line saying Events is a placeholder with: "Events: `/events` lists upcoming dates and programmes; each programme has its own page. Registration is a placeholder until the church events API is connected (`src/components/events/RegisterButton.tsx`)."
- [ ] **Step 7: Look at a programme page.** Restart dev and open `/events/arise-and-shine-conference` and `/events/back-to-bethel-retreat` at 375px and 1440px.
  - Expected: Arise & Shine lists its date with a Register button.
  - Expected: Back to Bethel shows "Dates" with the coming-soon text, since it has no dates.
  - Expected: the FAQ opens with the keyboard (Tab, Enter), and the gallery shows three photos.
  - Repeat once with the OS set to reduced motion.
- [ ] **Step 8: Commit.** `feat(site): programme pages show About, their dates, Good to know and a gallery`
