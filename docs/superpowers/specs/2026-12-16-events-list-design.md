# Rev. Stella ministry website: Events list design

**Date:** 2026-12-16
**Status:** Awaiting review
**Supersedes:** `2026-12-16-events-pages-design.md` (built and merged at `439f453`). Where the two disagree, this one wins.

## 1. Purpose

The ministry has changed what it wants. There are no pages of the site's own for single events or programmes. The site has one Events page that lists the events, each with a short description. Clicking an event takes the visitor to that event's own website or registration page, a link the assistant pastes in from the dashboard.

**Success criteria:**
- In the dashboard there is one list, **Events**. Each event has a title, date, place, photo, short description and an optional link with its button text.
- `/events` shows the next event large, then every other upcoming event grouped by month, each with its button when it has a link.
- Every event link opens the event's own page in a new tab. Nothing about registration happens on this site.
- Nothing on the site links to a page that no longer exists.

### Decisions made during design

- **Programmes are removed** entirely: the collection, its pages, its cards and its menu entries. Keeping them as cards that link out was rejected.
- **Each event chooses its button text:** "Register" or "Visit website". A single label for all events was rejected.
- **The church events API is no longer planned** for registration. Registration happens on each event's own page.

### Kept from the previous design

- The date helpers in `src/lib/events.ts`: `upcomingEvents` (an event stays listed until it ends), `groupByMonth` (months in Lagos time) and `formatEventRange`.
- The fields `endsAt` (with its "It must end after it starts." check), `venue` and `description`.
- `getUpcomingEvents` and `getNextEvent` in `src/lib/upcoming-events.ts`, and `EventMeta`.
- The "Next up" and "Upcoming" sections of `/events`.

### Out of scope

- A page of the site's own for any event.
- Past events.
- Checking that a link actually works. It's only checked for `https://`.

## 2. Dashboard

### 2.1 Events (`event-dates`, `src/cms/collections/EventDates.ts`)

- **Name:** the slug stays `event-dates`, so the table and existing rows are kept. The label becomes "Event" / "Events". The admin group stays "Events".
- **Fields, in this order:**

| Field | Type | Admin description |
|---|---|---|
| `title` | text, required | "The name of the event." |
| `startsAt` | date and time, required, Lagos time zone | unchanged |
| `endsAt` | date and time, optional, Lagos time zone, must be after `startsAt` | unchanged |
| `location` | text, required | unchanged |
| `venue` | text, optional | unchanged |
| `description` | textarea, **required** | "One or two sentences about the event, shown in the list." |
| `image` | upload, required | "The photo on its card." |
| `link` | text, optional, validated with the existing `httpsUrl` rule, but only when filled | "Optional. The event's own website or registration page, starting with https://." |
| `linkKind` | select, **required, default `register`**, options `register` ("Register") and `website` ("Visit website"); shown only when `link` is filled (`admin.condition`) | "What the button says." |

- **Removed fields:** `programme` and `registration`.
- **`defaultColumns`:** `title`, `startsAt`, `location`, `_status`.

### 2.2 Event programmes

The collection is removed from `payload.config.ts`, along with:
- its entry in `src/cms/live-preview.ts`;
- `event-programmes` in `src/lib/cms/preview.ts` (`PreviewSlug` and its preview path);
- its expectations in `src/cms/config.test.ts`.

The file `src/cms/collections/EventProgrammes.ts` is deleted.

### 2.3 Events page (`events-page` global)

- **`labels` ("Words on the pages")** keeps `nextUp` and `upcoming`, keeps `register` (its description becomes "On the button of an event whose link is for registering."), and gains `visitWebsite` (default "Visit website", "On the button of an event whose link is its website."). It loses `gatherings`, `about`, `programmeDates`, `faqs`, `gallery`, `registrationSoon` and `viewProgramme`.
- **`programmeComingSoon` is removed.** `comingSoon` stays ("Shown on the Events page when there are no upcoming events.").
- **The global's description** becomes "The Events page. The events themselves are in Events."

### 2.4 Migration

A new migration, `npm run payload migrate:create events_list`, does all of this:
- adds `link` and `link_kind` (default `'register'`) to `event_dates` and `_event_dates_v`;
- drops `programme_id` and `registration` from them;
- drops the `event_programmes` tables and their versions, FAQ and rels tables;
- drops the removed `labels_*` columns and `programme_coming_soon`, and adds `labels_visit_website` with its default.

> **Data loss:** deploying this permanently deletes every Event programme in the database. Today these are placeholder content. The README's deploy note says so.

Before merging, the whole migration chain is run on a fresh scratch database and then seeded, as was done for `events_pages`.

## 3. Content layer

### 3.1 Types (`src/content/types.ts`)

```ts
export type EventLinkKind = "register" | "website";

export type EventItem = {
  id: string;
  title: string;
  startsAt: string;
  endsAt?: string;
  location: string;
  venue?: string;
  description: string;
  image: ImageAsset;
  link?: { href: string; kind: EventLinkKind };
};

export type EventsLabels = { nextUp: string; upcoming: string; register: string; visitWebsite: string };

export type EventsContent = {
  menu: { upcoming: string; next: string; all: NavItem };
  labels: EventsLabels;
};
```

These are removed: `EventProgramme`, `Faq`, `Registration`, `EventsContent.programmePage`, and `EventItem.programme` and `registration`.

### 3.2 Mappers, queries and getters

- `toEventItem(doc)` loses its `draft` parameter, since it was only used for programme visibility:
  - `description` is `doc.description ?? ""`;
  - `link` is present only when `doc.link` is filled, as `{ href: doc.link, kind: doc.linkKind ?? "register" }`.
- These are removed:
  - `toEventProgramme`, `queryEventProgramme(s)` and `getEventProgramme(s)`;
  - `programmeHref`, `eventHref` and `programmeEvents`;
  - the `event-programmes` cache tags.
- `eventsMenuData(item, content, upcoming, timeZone)` builds the menu from the upcoming events: the first is "Next up", the next three are the list (§5).
- `eventsUi.menu.gatherings` becomes `eventsUi.menu.upcoming: "Coming up"`. `eventsUi.programmeCta`, `registerNote` and `registerClose` are removed.

## 4. `/events` page

- **Order:**
  - the hero, unchanged;
  - **Next up:** photo, `nextUp` label, title, `EventMeta`, description and `EventLink`;
  - **Upcoming:** month groups of rows. Each row has `EventMeta`, the title, the description, and `EventLink` on the right from `md:` up.
  - With no upcoming events, `ComingSoon` (`comingSoon` text) replaces Next up and Upcoming. The "Our gatherings" section is removed.
- **`EventLink`** (`src/components/events/EventLink.tsx`, a server component) replaces `RegisterButton` and `register-state.ts`:
  - renders nothing without a link;
  - otherwise a pill `<a href target="_blank" rel="noopener noreferrer">` with `labels.register` or `labels.visitWebsite` and "(opens in a new tab)" for screen readers.
- **The event title** in both sections is also a link to the same address, with the same new-tab treatment, when there is a link.
- **`src/app/(site)/events/[slug]/`** is deleted, along with `ProgrammeAbout`, `ProgrammeDates`, `Faqs`, `Gallery`, `ProgrammeCards` and `section-heading.ts`.

## 5. Navbar Events menu and Home

- **`EventsMenuData`:**
  - `programmes` becomes `upcoming: { title: string; date: string; startsAt: string }[]`, with at most 3 entries, the events after the next one;
  - `gatherings` becomes `upcomingLabel`.
- **Desktop mega menu, left column:** `upcomingLabel`, then the up to three events (title and formatted date), each linking to `/events`. The column is hidden when there are none.
- **Right column:** "Next up" as now, linking to `/events`.
- **Mobile drawer:** the same list.
- **`Navbar` and `NavbarLive`** take `upcoming: EventItem[]` from `getUpcomingEvents()` instead of `programmes` and `nextEvent`.
- **Home "Next event" card:** links to `/events`.

## 6. Seed

- `src/cms/seed/data/events.ts` holds the three events, still marked placeholder, each with a description. The first has `link: { href: "https://example.org/arise-and-shine/register", kind: "register" }`, the second a `website` link, and the third no link.
- `eventProgrammes` is removed from the seed and its tests (`content.test.ts`, `consistency.test.ts`, `images.test.ts`, `seed.int.test.ts`).

## 7. Testing

- **Unit:**
  - `toEventItem` maps a link and its kind, leaves out an empty link, defaults a missing kind to `register`, and maps a missing description to `""`;
  - `eventsMenuData` takes the next event and up to three after it;
  - the existing date-helper tests stay.
- **Validation:** an empty link is accepted; `http://example.org` and `example.org` are refused with "Use a full link starting with https://."
- **Integration:**
  - the seed round-trips `link` and `linkKind`;
  - an event saved before the change (with no link) maps without a link.
- **E2E:** the programme About flow is replaced. Filling in an event's link and publishing shows a button on `/events` whose `href` is that link and that opens in a new tab. Clearing the link removes the button. The old `/events/back-to-bethel-retreat` address answers 404.
- **Manual:** `/events` and the navbar menu, at phone and desktop widths.

## 8. Files

| File | Change |
|---|---|
| `src/cms/collections/EventDates.ts` | labels, `link`, `linkKind`; drop `programme` and `registration` |
| `src/cms/collections/EventProgrammes.ts` | deleted |
| `src/cms/globals/EventsPage.ts` | trimmed `labels`, `visitWebsite`; drop `programmeComingSoon` |
| `src/payload.config.ts`, `src/cms/live-preview.ts`, `src/lib/cms/preview.ts`, `src/cms/config.test.ts` | no programmes |
| `src/migrations/*_events_list.ts` | new |
| `src/payload-types.ts` | regenerated |
| `src/content/types.ts`, `src/content/ui.ts` | §3.1 |
| `src/lib/cms/map.ts`, `queries.ts`, `src/lib/content.ts`, `src/lib/events.ts`, fixtures and tests | §3.2 |
| `src/components/events/EventLink.tsx` | new; `RegisterButton.tsx`, `register-state.ts` and its test deleted |
| `src/components/sections/events/*` | keep `NextUp`, `UpcomingList`; delete the rest |
| `src/components/views/EventsView.tsx`, `src/components/live/EventsLive.tsx`, `src/app/(site)/events/page.tsx` | no programmes |
| `src/app/(site)/events/[slug]/` | deleted |
| `src/components/layout/EventsMenu.tsx`, `MobileMenu.tsx`, `Navbar.tsx`, `src/components/live/NavbarLive.tsx` | §5 |
| `src/components/sections/home/NextEventCard.tsx` | links to `/events` |
| `src/cms/seed/*` | §6 |
| `src/e2e/admin-flows.e2e.test.ts` | §7 |
| `README.md` | Events line; deploy note with the data-loss warning |
