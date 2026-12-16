# Rev. Stella ministry website: Events pages design

**Date:** 2026-12-16
**Status:** Built (`439f453`), then superseded by `2026-12-16-events-list-design.md`: there are no programme pages; events link to their own sites.
**Builds on:** Stage 2 (Payload CMS, `2026-12-10-payload-cms-design.md`) and live preview (`2026-12-12-live-preview-design.md`, `2026-12-15-instant-live-preview-design.md`)

## 1. Purpose

`/events` and every programme page at `/events/[slug]` show only a hero and a "Coming soon" panel today, even though the dashboard already holds Event programmes and Event dates. This change builds both pages out from that data, and adds the dashboard fields the pages need, so that Rev. Stella's assistant can fill each part in whenever it's ready.

**Success criteria:**
- `/events` shows the next event, every other upcoming date grouped by month, and a card for each programme.
- Each programme page shows what the programme is, its upcoming dates, a Q&A section and a photo gallery.
- Every new word, photo and date can be edited in `/admin`. Every new dashboard field is optional. A section with nothing filled in isn't shown, and no page breaks while content is missing.
- Past dates drop off by themselves, with no one editing anything.
- When the church's events API is ready, adding registration changes only the Register button (§6), not the pages or the dashboard.

### Decisions made during design

- **Registration comes from the church's own events backend.** Its endpoints are being built elsewhere and will be provided later. This round adds a per-date registration status and a Register button with a placeholder action. It doesn't use external links or an on-site form.
- **Fixed fields over a page builder.** The person editing is non-technical (see the project's dashboard notes). Fixed, optional sections are easier to use than arrangeable blocks, and they keep programme pages consistent with each other.
- **`/events` layout:** Next up, then Upcoming by month, then Our gatherings. Showing only programmes, or only dates, was rejected.
- **Programme page sections:** About, Upcoming dates, Good to know (Q&A), Gallery.

### Out of scope

- Calls to the registration API, and any attendee data.
- A page of its own for an event date with no programme (its row shows its details inline).
- Listing past events.
- Instant typed-as-you-go preview for Event programmes and Event dates. They keep the existing preview, which refreshes after each autosave, as the instant-preview spec deferred them.

## 2. Dashboard changes

### 2.1 Event dates (`event-dates`, `src/cms/collections/EventDates.ts`)

The existing fields (title, date and time, location, image, programme) stay as they are. New fields, all optional unless noted:

| Field | Type | Admin description |
|---|---|---|
| `endsAt` | date, `dayAndTime`, `timezone: true`, label "Ends" | "Optional. When it ends, for gatherings over several days." Validation: if it's set, it must be after `startsAt` ("It must end after it starts."). |
| `venue` | text | "Optional. The place, like Bethel Hall, 12 Allen Avenue, Ikeja." |
| `description` | textarea | "Optional. One or two sentences about this date." |
| `registration` | select: `none` (label "No registration"), `soon` ("Registration opens soon"), `open` ("Registration open"); **required, default `none`** | "Whether people can register for this date." |

`defaultColumns` gains `registration`. The `endsAt` validator goes in `src/cms/validation.ts` as `endsAfterStart(endsAt, startsAt)`, with unit tests.

### 2.2 Event programmes (`event-programmes`, `src/cms/collections/EventProgrammes.ts`)

The existing fields stay. The new fields go after `image`, all optional:

| Field | Type | Admin description |
|---|---|---|
| `about` | textarea, label "About" | "What it is, who it's for and what to expect. Leave a blank line between paragraphs." |
| `faqs` | array, label "Good to know", each row `question` (text, required) and `answer` (textarea, required) | "Questions people ask, like Who should attend?, What should I bring? or Does it cost anything?" |
| `gallery` | upload to `images`, `hasMany`, label "Gallery" | "Photos from past editions." |

### 2.3 Events page (`events-page` global, `src/cms/globals/EventsPage.ts`)

The section headings and button labels, so every word on the pages stays editable. They go in a group named `labels` ("Words on the pages"), each a required text field, seeded with:

| Name | Seed |
|---|---|
| `nextUp` | Next up |
| `upcoming` | Upcoming |
| `gatherings` | Our gatherings |
| `about` | About |
| `programmeDates` | Dates |
| `faqs` | Good to know |
| `gallery` | Gallery |
| `register` | Register |
| `registrationSoon` | Registration opens soon |
| `viewProgramme` | About this gathering |

The existing `comingSoon` text is now shown on `/events` only when there are no upcoming dates. `programmeComingSoon` is shown in a programme page's Dates section when it has no upcoming dates. Both descriptions are updated to say so.

### 2.4 Migration and seed

- A new Payload migration in `src/migrations/` (`npx payload migrate:create events_pages`) adds the columns, the `faqs` table, the gallery relation, and the `labels` group with the seed values above as defaults for the existing row.
- `src/cms/seed/data/events.ts` gets placeholder content, marked as placeholder as it is now:
  - each programme gets `about` (two paragraphs), two or three `faqs` and a three-photo `gallery` from the existing placeholder photos;
  - the dates get a `venue` and a `description`;
  - Women of Purpose Retreat gets an `endsAt` two days after it starts, so the date range shows;
  - one date each is set to `open`, `soon` and `none`.
- `seed.int.test.ts` checks that the new fields round-trip.

## 3. Content layer

### 3.1 Types (`src/content/types.ts`)

```ts
export type Registration = "none" | "soon" | "open";

export type EventItem = {
  // existing: id, title, startsAt, location, image, programme?
  endsAt?: string;
  venue?: string;
  description?: string;
  registration: Registration;
};

export type Faq = { question: string; answer: string };

export type EventProgramme = {
  // existing: slug, title, heading, short?, blurb, image
  about: string[];      // paragraphs; [] when empty
  faqs: Faq[];          // [] when empty
  gallery: ImageAsset[]; // [] when empty
};

export type EventsLabels = {
  nextUp: string; upcoming: string; gatherings: string; about: string; programmeDates: string;
  faqs: string; gallery: string; register: string; registrationSoon: string; viewProgramme: string;
};

export type EventsContent = {
  menu: ...;                                       // unchanged
  programmePage: { comingSoon: string; cta: NavItem }; // unchanged
  labels: EventsLabels;
};
```

### 3.2 Mappers (`src/lib/cms/map.ts`)

- `toEventItem` maps the new fields. Empty strings become `undefined`, and a missing `registration` becomes `"none"`.
- `toEventProgramme` uses `splitParagraphs` for `about`, maps `faqs`, and maps `gallery` with `toImages`, as other image lists do: a gallery image that can't be shown makes the programme unshowable, which `mapShowable` handles (skipped in drafts, an error naming the field when published).
- `toEventsContent` maps `labels`.
- Mapper tests in `map.test.ts` use the fixtures in `__fixtures__`, extended with the new fields.

### 3.3 Pure helpers (`src/lib/events.ts`, unit-tested in `events.test.ts`)

- `upcomingEvents(events, now)`: dates whose end (or start, when there's no end) is at or after `now`, sorted by start. A gathering that runs over several days stays listed until it ends. Invalid dates are skipped. `selectNextEvent` becomes `upcomingEvents(...)[0] ?? null`, so the Home card and the Events page always agree.
- `groupByMonth(events, timeZone)`: `{ key: "2027-06", label: "June 2027", events }[]` in order, with months taken in the site's time zone.
- `formatEventRange(startsAt, endsAt, timeZone)`:
  - no end, or the same day: `Sat 13 Mar 2027 · 10:00`
  - same month: `Fri 19 – Sun 21 Jun 2027`
  - different months: `Fri 30 Jun – Sun 2 Jul 2027`
  - different years: both dates in full.
  `formatEventDate` stays for the Home card and the menu.
- `programmeEvents(events, slug)`: the dates linked to one programme.

### 3.4 Getters

- `getUpcomingEvents()` goes in `src/lib/next-event.ts` (renamed to `src/lib/upcoming-events.ts`, keeping `getNextEvent` there too). It uses `"use cache"`, `cacheLife("hours")` and tags `event-dates`, `event-programmes`, `images`, as `getNextEvent` does. It returns `upcomingEvents(dates, new Date())`. `getNextEvent` becomes `(await getUpcomingEvents())[0] ?? null`.
- `getEventProgrammes`, `getEventProgramme` and `getEventsContent` are unchanged apart from carrying the new fields.

## 4. `/events` page

`src/app/(site)/events/page.tsx` fetches the intro, `events-page`, the events content, the upcoming events and the programmes in parallel, and hands them to `EventsView`. In Draft Mode, `EventsLive` follows `events-page` as it does now, mapping the live document with both `toPageIntro` and `toEventsContent` so the labels change as they are typed. The upcoming events and programmes are passed in from the server and refresh with the autosave refresh, as other collection data does.

Top to bottom:

1. **Hero:** `PageHero`, as now.
2. **Next up** (`sections/events/NextUp.tsx`, dark): the first upcoming event, large. A wide photo on one side; on the other, the `nextUp` label, the title as a display heading, the date range, the location and venue, the description, and the actions: the Register button (§6) and, if it belongs to a programme, a `viewProgramme` link to that programme's page.
3. **Upcoming** (`sections/events/UpcomingList.tsx`, paper): the remaining upcoming events grouped by month. Each month label is a small heading. Each event is a row with the date range on the left, then the title, location and description (if any), with the Register button or "Registration opens soon" tag on the right. A row with a programme links its title to the programme's page. On phones a row stacks. Not shown when there's only the one upcoming event.
4. **When there are no upcoming events**, sections 2 and 3 are replaced by `ComingSoon` with `events-page.comingSoon`, as on the page today.
5. **Our gatherings** (`sections/events/ProgrammeCards.tsx`): a card per programme in menu order, with photo, accent heading, short name and blurb, linking to `/events/[slug]`. Not shown when there are no programmes.

Headings: the page `<h1>` stays in the hero, and the sections use `<h2>`. Motion uses the existing `Reveal`, `SplitReveal` and `Photo`, which respect reduced motion.

## 5. `/events/[slug]` programme page

`src/app/(site)/events/[slug]/page.tsx` keeps its Suspense shape and static params. It also fetches `getUpcomingEvents()` and filters with `programmeEvents`.

Top to bottom:

1. **Hero:** `PageHero variant="single"` with the heading, blurb and image. `comingSoon` is no longer passed to the hero.
2. **About** (`sections/events/ProgrammeAbout.tsx`): the `about` label and the paragraphs. Hidden when `about` is empty.
3. **Dates** (`sections/events/ProgrammeDates.tsx`): the programme's upcoming dates, each showing the date range, location, venue, description and Register button. With none, it shows `programmeComingSoon` in the same section, so the page always says when to check back.
4. **Good to know** (`sections/events/Faqs.tsx`): an accordion of questions and answers using `<details>`/`<summary>`, which works without JavaScript and is keyboard and screen-reader friendly. Hidden when empty.
5. **Gallery** (`sections/events/Gallery.tsx`): a responsive grid (two columns on phones, three on desktop) of `Photo`s with alt text. Hidden when empty. There's no lightbox this round.
6. **Closing:** the existing `cta` ("All events") as a button at the bottom, in place of the old `ComingSoon` panel.

## 6. The Register button (`components/events/RegisterButton.tsx`)

This is the one place registration lives, so the church API only changes this component.

- `registration: "none"` renders nothing.
- `"soon"` renders a quiet tag with `labels.registrationSoon`.
- `"open"` renders a `Button` with `labels.register`. In this round it opens a small dialog (the existing `use-dialog` pattern) that says registration will open here shortly. When the API arrives, this action is swapped for the real flow, using the event's `id`.

**Open question for the API round:** how a dashboard Event date maps to an event in the church backend (its ID, or matching by date and title). This doesn't block this round.

## 7. Errors and empty content

- Every new field is optional, so the pages hide empty sections instead of failing (§4, §5).
- An event date or programme with an image that can't be shown (its main image or a gallery image) is handled by `mapShowable`, as today.
- The existing `PageError` and draft "fill in" behaviour is unchanged.

## 8. Testing

- **Unit:** `events.test.ts` covers `upcomingEvents` (still listed until it ends, invalid dates, sort), `groupByMonth` (time-zone edge: 23:30 on 31 May UTC is June in Lagos), `formatEventRange` (all four shapes) and `programmeEvents`. `validation.test.ts` covers `endsAfterStart`. `map.test.ts` covers the new fields and the empty-field defaults.
- **Integration:** `seed.int.test.ts` checks the round-trip of new fields; `queries.int.test.ts` checks that `labels` and `faqs` come back.
- **E2E:** in the admin flows, filling a programme's About shows it on its page, and clearing it hides the section.
- **Manual:** `/events` and one programme page at phone and desktop widths; reduced motion; keyboard through the FAQ and the Register dialog.

## 9. Files

| File | Change |
|---|---|
| `src/cms/collections/EventDates.ts` | `endsAt`, `venue`, `description`, `registration` |
| `src/cms/collections/EventProgrammes.ts` | `about`, `faqs`, `gallery` |
| `src/cms/globals/EventsPage.ts` | `labels` group; updated descriptions |
| `src/cms/validation.ts` | `endsAfterStart` |
| `src/migrations/*_events_pages.ts` | new migration |
| `src/payload-types.ts` | regenerated |
| `src/cms/seed/data/events.ts`, `src/cms/seed/seed.ts` | placeholder content for new fields |
| `src/content/types.ts` | types in §3.1 |
| `src/lib/cms/map.ts` (+ fixtures, tests) | new fields |
| `src/lib/events.ts` (+ tests) | helpers in §3.3 |
| `src/lib/next-event.ts` → `src/lib/upcoming-events.ts` | `getUpcomingEvents`, `getNextEvent` |
| `src/app/(site)/events/page.tsx`, `[slug]/page.tsx` | new data and sections |
| `src/components/views/EventsView.tsx`, `src/components/live/EventsLive.tsx` | new props and sections |
| `src/components/sections/events/*` | `NextUp`, `UpcomingList`, `ProgrammeCards`, `ProgrammeAbout`, `ProgrammeDates`, `Faqs`, `Gallery` |
| `src/components/events/RegisterButton.tsx` | §6 |
| `README.md` | Events is no longer a placeholder |
