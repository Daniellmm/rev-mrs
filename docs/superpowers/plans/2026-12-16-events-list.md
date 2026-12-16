# Events List Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace programmes and programme pages with one Events list in which every event links out to its own website or registration page.

**Architecture:** The work runs in three stages, so every task stays green:
1. The site stops using programmes while they still exist (Task 1).
2. Events gain a link and its button text from end to end (Task 2).
3. Programmes and registration leave the schema, with one migration that is proven on a scratch database (Task 3). Seed content, the e2e test and the README follow (Task 4).

The date helpers, `EventMeta`, `NextUp`, `UpcomingList` and `getUpcomingEvents` stay.

**Tech Stack:** Next.js with cacheComponents (read `node_modules/next/dist/docs/` before touching routing or caching, per AGENTS.md), Payload 3.95 on Postgres, Tailwind, Vitest (unit, integration and e2e configs), Puppeteer.

**Spec:** `docs/superpowers/specs/2026-12-16-events-list-design.md`

## Global Constraints

- Every command needs `export PATH=$HOME/.nvm/versions/node/v24.24.0/bin:/usr/local/bin:$PATH` (node isn't on the default PATH here).
- The dev and test databases are kept in step by Payload's automatic dev-mode schema push. Never run `payload migrate` on them, because it prompts about data loss. Migrations are proven on a fresh scratch database (`revstella_migcheck`, created and dropped through `docker exec revstella-db-1 psql -U revstella`) with `NODE_ENV=production`.
- Never reseed the dev database (`revstella`). Visual and e2e checks run on the test database: `set -a && . ./.env && set +a && export DATABASE_URL="$DATABASE_URL_TEST" UPLOADS_DIR=./media-test`, then `npm run seed -- --reset`, `npm run build`, and `npx next start -p 3100`.
- Every dashboard field has an admin description (`config.test.ts` enforces this). Copy descriptions verbatim from spec §2.
- External links: `target="_blank" rel="noopener noreferrer"`, with the sr-only text " (opens in a new tab)", as `Button` does.
- Seed content stays marked `// PLACEHOLDER CONTENT`.
- Commits follow `feat(site|cms): …` and end with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **An event saved before this change, with no link and a null description.** It should still be listed, with no button and no broken anchor. → Task 2 mapper test, and the Task 3 integration test.
2. **A link typed without `https://`** (`example.org` or `http://…`). The dashboard refuses it with "Use a full link starting with https://.", and an empty link is accepted. → Task 2 validation test.
3. **An old programme address** (`/events/back-to-bethel-retreat`) from a bookmark or search result. It should answer 404, not error. → Task 4 e2e.
4. **Only one upcoming event.** The menu's "Coming up" column is hidden, and only the Next up card shows. → Task 1 `eventsMenuData` test.
5. **A filled-in link with no button choice** (`linkKind` null in old rows). The button says "Register". → Task 2 mapper test.

---

### Task 1: The site stops using programmes

**Files:**
- Delete:
  - `src/app/(site)/events/[slug]/`
  - in `src/components/sections/events/`: `ProgrammeAbout.tsx`, `ProgrammeDates.tsx`, `Faqs.tsx`, `Gallery.tsx`, `ProgrammeCards.tsx` and `section-heading.ts`
- Modify:
  - `src/lib/events.ts` (+ test)
  - `src/content/types.ts` and `src/content/ui.ts` (menu only)
  - `src/lib/cms/map.ts` (`toEventsContent` menu)
  - `src/components/layout/EventsMenu.tsx`, `MobileMenu.tsx` and `Navbar.tsx`
  - `src/components/live/NavbarLive.tsx`
  - `src/components/sections/home/NextEventCard.tsx`
  - `src/components/sections/events/NextUp.tsx` and `UpcomingList.tsx`
  - `src/components/views/EventsView.tsx`, `src/components/live/EventsLive.tsx` and `src/app/(site)/events/page.tsx`

**Interfaces:**
- Produces:
  - `EventsContent["menu"] = { upcoming: string; next: string; all: NavItem }`, with `eventsUi.menu.upcoming = "Coming up"` replacing `gatherings`.
  - `EventsMenuData = { label; href; upcomingLabel: string; nextLabel; all; upcoming: { title: string; date: string; startsAt: string }[]; next: EventsMenuNext | null }`.
  - `eventsMenuData(item: MainNavItem, content: EventsContent, upcoming: EventItem[], timeZone: string): EventsMenuData`: `next` is built from `upcoming[0]` with `href: "/events"`, and the list is `upcoming.slice(1, 4)`.
  - `EventsView({ intro, content, upcoming, timeZone })` and `EventsLive({ eventsDoc, upcoming, timeZone })`, without `programmes`.
  - `Navbar` and `NavbarLive` take `upcoming: EventItem[]`, from `getUpcomingEvents()`.
- Removed: `programmeHref`, `eventHref` and `programmeEvents` from `src/lib/events.ts`.

- [ ] **Step 1: Write the failing tests** in `events.test.ts`, `describe("eventsMenuData")`. Use `item = { label: "Events", href: "/events" }`, `content` built with `menu: { upcoming: "Coming up", next: "Next up", all: { label: "See all events", href: "/events" } }`, and `tz = "Africa/Lagos"`.
  - Five upcoming events give `next.title === events[0].title`, `next.href === "/events"`, and `upcoming` holding the titles of `events[1..3]` (length 3).
  - `upcoming[0].date === formatEventDate(events[1].startsAt, tz)`.
  - One event gives `upcoming` equal to `[]`, with `next` set.
  - No events give `next` null and `upcoming` equal to `[]`.
  - Delete the `programmeHref`, `eventHref` and `programmeEvents` tests and their imports.
- [ ] **Step 2: Run and see them fail.** Run `npx vitest run src/lib/events.test.ts`. Expected: FAIL (the new signature, `upcoming` isn't a property).
- [ ] **Step 3: Implement.**
  - Change `eventsMenuData` and the menu types and UI string as in Interfaces, and update `toEventsContent` to map `menu` from `eventsUi.menu`.
  - Delete the three helpers.
  - **`EventsMenu`:** the left column lists `upcomingLabel` and up to three rows (title, then `<time dateTime={startsAt}>{date}</time>`), each a `Link` to `/events`. The whole column isn't rendered when `upcoming` is empty.
  - **`MobileMenu`:** shows the same rows where it listed programmes.
  - **`Navbar` and `NavbarLive`:** fetch and pass `upcoming` instead of `programmes` and `nextEvent`.
  - **`NextEventCard`:** links to `"/events"`.
  - **`NextUp` and `UpcomingList`:** drop the programme links. The title becomes plain text for now; Task 2 makes it a link.
  - **`EventsView`:** drops `ProgrammeCards` and the `programmes` prop.
  - **`EventsLive` and the page:** drop `getEventProgrammes`.
  - Delete the files listed under Delete.
- [ ] **Step 4: Run the checks.** Run `npx tsc --noEmit && npm run lint && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Commit.** `feat(site): no programme pages; the Events menu lists the next events`

### Task 2: An event's link and its button

**Files:**
- Modify:
  - `src/cms/collections/EventDates.ts`, `src/cms/globals/EventsPage.ts` and `src/cms/validation.ts` (+ test)
  - `src/payload-types.ts` (regenerate)
  - `src/content/types.ts`
  - `src/lib/cms/map.ts`, its fixtures and its tests
  - `src/cms/seed/data/events.ts` and `src/cms/seed/seed.ts` (the label only)
  - `NextUp.tsx` and `UpcomingList.tsx`
- Create: `src/components/events/EventLink.tsx`
- Delete: `src/components/events/RegisterButton.tsx`, `register-state.ts` and `RegisterButton.test.ts`

**Interfaces:**
- Produces:
  - `optionalHttpsUrl(value: Text): Verdict` in `validation.ts`: `true` when empty, otherwise `httpsUrl(value)`.
  - `EventLinkKind = "register" | "website"`, and `EventItem.link?: { href: string; kind: EventLinkKind }`.
  - `EventsLabels` gains `visitWebsite: string`.
  - `EventLink({ link, labels, eventTitle, tone }: { link?: EventItem["link"]; labels: Pick<EventsLabels, "register" | "visitWebsite">; eventTitle: string; tone?: "light" | "dark" })`, a server component.
  - Payload `P.EventDate` gains `link?: string | null` and `linkKind?: "register" | "website" | null`, and `P.EventsPage.labels.visitWebsite: string`.

- [ ] **Step 1: Write the failing tests.**
  - **`validation.test.ts`:**
    - `optionalHttpsUrl(null)` and `optionalHttpsUrl("")` give `true`;
    - `optionalHttpsUrl("https://example.org/register")` gives `true`;
    - `optionalHttpsUrl("http://example.org")` and `optionalHttpsUrl("example.org")` give `"Use a full link starting with https://."`.
  - **`map.test.ts`, `describe("event links")`:**
    - `toEventItem({ ...eventWith(null), link: "https://example.org/r", linkKind: "website" }, false).link` equals `{ href: "https://example.org/r", kind: "website" }`;
    - the same with `linkKind: null` gives `kind: "register"`;
    - `link: ""` and `link: null` each give no `link` property;
    - `toEventsContent(eventsPage).labels.visitWebsite === "Visit website"` (add `visitWebsite` to the fixture's labels).
- [ ] **Step 2: Run and see them fail.** Run `npx vitest run src/cms/validation.test.ts src/lib/cms/map.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
  - **`EventDates`:**
    - after `description`, add `link` (text, `validate: optionalHttpsUrl`) and `linkKind`. `linkKind` is a select with `required: true`, `defaultValue: "register"`, labels "Register" and "Visit website", and `admin.condition: (_, sibling) => Boolean(sibling?.link)`;
    - use the descriptions from spec §2.1;
    - change the labels to "Event" / "Events".
  - **`EventsPage`:** add a `visitWebsite` label (default "Visit website") and update the `register` description, both per spec §2.3.
  - Run `npm run generate:types`.
  - **Types and mapper:** add the types, then the `link` mapping in `toEventItem` (present only when `doc.link` is truthy, `kind` from `doc.linkKind ?? "register"`).
  - **Seed:** add `visitWebsite` to `eventsContent.labels`; `seed.ts` already writes `labels` whole.
  - **`EventLink`:** with no link it returns `null`. Otherwise it renders `<a className={pillClasses(tone === "light" ? "solid-light" : "solid-dark")} href target="_blank" rel="noopener noreferrer">` holding the label, then `<span className="sr-only">: {eventTitle} (opens in a new tab)</span>`.
  - **`NextUp` and `UpcomingList`:** swap `RegisterButton` for `EventLink`. When `event.link` is set, the title is wrapped in an `<a>` with the same href and new-tab attributes.
  - Delete the three RegisterButton files.
- [ ] **Step 4: Run and see them pass.** Run `npx vitest run src/cms/validation.test.ts src/lib/cms/map.test.ts && npx tsc --noEmit && npm run lint && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Commit.** `feat(cms): each event links to its own site, with Register or Visit website on its button`

### Task 3: Programmes and registration leave the schema

**Files:**
- Delete: `src/cms/collections/EventProgrammes.ts`
- Modify:
  - `src/payload.config.ts`, `src/cms/live-preview.ts`, `src/lib/cms/preview.ts` (+ `preview.test.ts`) and `src/cms/config.test.ts`
  - `EventDates.ts` (drop `programme` and `registration`; `description` becomes required; new description texts; `defaultColumns`) and `EventsPage.ts` (trim `labels`; drop `programmeComingSoon`; descriptions)
  - `src/content/types.ts`, `src/lib/cms/map.ts`, `src/lib/cms/queries.ts`, `src/lib/content.ts`, `src/lib/upcoming-events.ts` (+ test), fixtures and tests
  - `src/cms/seed/data/events.ts`, `src/cms/seed/seed.ts`, `src/cms/seed/data/{content,consistency,images}.test.ts` and `src/cms/seed/seed.int.test.ts`
  - `src/lib/cms/queries.int.test.ts`
- Create: `src/migrations/<timestamp>_events_list.ts` (+ `.json`)

**Interfaces:**
- Consumes: Task 2's types.
- Produces:
  - the final types of spec §3.1, with `EventsLabels = { nextUp; upcoming; register; visitWebsite }` and `EventsContent = { menu; labels }`;
  - `toEventItem(doc: P.EventDate): EventItem`, with no `draft` parameter;
  - `queryEventDates(payload, draft)`, unchanged in signature;
  - the cache tags of `getUpcomingEvents` become `"event-dates", "images"`.

- [ ] **Step 1: Write the failing tests.**
  - **`map.test.ts`:**
    - `toEventItem({ ...eventDoc, description: null })` gives `description: ""`;
    - `toEventsContent(eventsPage)` equals `{ menu: eventsUi.menu, labels: { nextUp, upcoming, register, visitWebsite } }` (rename `eventWith(linked)` to a plain `eventDoc` fixture without `programme`).
  - **`upcoming-events.test.ts`:** the tags equal `["event-dates", "images"]`, so the test fails while `event-programmes` is still there.
  - **`config.test.ts`:** remove the `event-programmes` expectations, and expect `event-programmes` to be absent from the config's collections.
  - Delete the programme tests in `map.test.ts`, `content.test.ts` and the `queries.int.test.ts` hidden-programme lines.
- [ ] **Step 2: Run and see them fail.** Run `npx vitest run src/lib src/cms`. Expected: the new assertions FAIL.
- [ ] **Step 3: Implement the removals** per spec §2.2–2.3, §3.1–3.2 and §6.
  - Remove the collection from the config, live preview and preview.
  - In `EventDates`, set `description` to `required: true` with the spec §2.1 text, and `title`'s description to "The name of the event."
  - In `EventsPage`, the `labels` group keeps four fields.
  - Remove `programmePage` from `toEventsContent`.
  - Remove `toEventProgramme`, `queryEventProgramme(s)`, `getEventProgramme(s)` and `queryPageIntro`'s programme use, if any.
  - **Seed:**
    - drop `eventProgrammes` and `createProgrammes`;
    - `createEventDates` no longer takes `programmeId`;
    - `writeGlobals` drops `programmeComingSoon`;
    - the `visit([...])` list drops `eventProgrammes`.
  - Fix every other compile error the type change reveals.
- [ ] **Step 4: Run and see them pass.** Run `npm run generate:types && npx tsc --noEmit && npm run lint && npx vitest run`. Expected: all pass.
- [ ] **Step 5: Generate the migration.** Run `npm run payload migrate:create events_list`. Read the UP SQL. Expected:
  - `DROP TABLE` for `event_programmes`, `_event_programmes_v`, `event_programmes_faqs`, `_event_programmes_v_version_faqs`, `event_programmes_rels` and `_event_programmes_v_rels`;
  - `DROP COLUMN` for `programme_id`, `registration`, `programme_coming_soon` and the seven removed `labels_*` (and their `version_` twins);
  - `ADD COLUMN` for `link`, `link_kind` (DEFAULT `'register'`) and `labels_visit_website` (DEFAULT `'Visit website'`);
  - drops of the now-unused enum types;
  - no `NOT NULL` without a default.
  - If the generator prompts about renaming a column (for example `registration` → `link_kind`), answer "create column", never "rename".
- [ ] **Step 6: Prove the migration.** On a fresh scratch database with `NODE_ENV=production`, run `npx payload migrate` (all four migrations), then `npm run seed`, then `psql` `select labels_visit_website from events_page; select count(*) from event_dates where link is not null;`. Expected: "Done", "Seeded", `Visit website`, and `2` (after Task 4's seed links; if you run it before Task 4, `0` is fine). Drop the scratch database.
- [ ] **Step 7: Run the integration suite.** Run `npm run test:integration`. Expected: all pass. The seed round-trip compares `events` whole (via `queryEventDates`), so update `seed.int.test.ts`'s event-row tuple to `[title, startsAt, endsAt, location, venue, description, link]`.
- [ ] **Step 8: Commit.** `feat(cms): programmes and registration are gone; one migration removes them`

### Task 4: Seed links, e2e and README

**Files:**
- Modify: `src/cms/seed/data/events.ts`, `src/lib/cms/queries.int.test.ts`, `src/e2e/admin-flows.e2e.test.ts` and `README.md`

- [ ] **Step 1: Add the seed links and their tests.**
  - **Seed data:** the Arise & Shine event gets `link: { href: "https://example.org/arise-and-shine/register", kind: "register" }`; Women of Purpose gets `{ href: "https://example.org/women-of-purpose", kind: "website" }`; A Night of Worship gets none. `seed.ts` writes `link: event.link?.href ?? null` and `linkKind: event.link?.kind ?? "register"`.
  - **`queries.int.test.ts`:** the event created as a draft in `beforeAll` (no link) maps with no `link` property. Use `queryEventDates(payload, true)` and find it by title.
- [ ] **Step 2: Run the integration suite.** Run `npm run test:integration`. Expected: all pass.
- [ ] **Step 3: Replace the e2e test.** Replace the programme About flow with **"an event's link shows its button on /events, and clearing it removes the button"**:
  - Find `A Night of Worship` through the API (it has no link) and keep its `link` and `linkKind` for `afterAll` to restore.
  - In the editor:
    - start waiting with `autosaved` *before* typing `https://example.org/stamp-${stamp}` into `#field-link`;
    - await the autosave, then `submit(editor, "#action-save", apiPath)`.
  - As a visitor, on `/events`:
    - `a[href="https://example.org/stamp-${stamp}"]` exists, with `target="_blank"`;
    - its text includes "Register".
  - In the editor, clear the link (select the field, Backspace), await the autosave, then submit. Reload as the visitor; the anchor is gone.
  - `fetch(baseUrl + "/events/back-to-bethel-retreat")` gives status `404`.
  - Remove the `bethel` restore from `afterAll`, and add the event restore.
- [ ] **Step 4: Run it against the test server.** Reset and seed the test database, build, and serve on port 3100 (Global Constraints). Run `E2E_BASE_URL=http://localhost:3100 npm run test:e2e`. Expected: every test passes, including the new one.
- [ ] **Step 5: Check the pages visually.** Take Puppeteer screenshots of `/events` at 1440 and 375 wide with reduced motion (scroll first, so lazy images load). Open the navbar Events menu at 1440 and the phone drawer at 375.
  - Expected: Next up shows Arise & Shine with a "Register" button.
  - Expected: Women of Purpose shows "Visit website", and A Night of Worship shows no button.
  - Expected: the menu's "Coming up" column lists two events. Stop the server you started.
- [ ] **Step 6: Update the README.**
  - Replace the Events line with: "Events: `/events` lists upcoming events; each event's button opens its own website or registration page, set per event in the dashboard."
  - Add a deploy note after the events_pages one: "The Events list replaced programmes with `<timestamp>_events_list`: run `npx payload migrate` on the VPS after pulling it. **It permanently deletes every Event programme in the database.**"
- [ ] **Step 7: Commit.** `feat(site): each event's button opens its own page; old programme addresses are gone`
