# Rev. Stella ministry website: Content dashboard (Payload CMS) design

**Date:** 2026-12-10
**Status:** Approved
**Stage:** 2 (content dashboard), building on `2026-12-08-rev-stella-stage1-design.md`, `2026-12-08-media-page-design.md` and `2026-12-09-shop-design.md`. **This replaces the Stage 1 plan to use Sanity.**

## 1. Purpose

Today every word, image and audio file on the site lives in typed files in `src/content/`. Stage 2 moves the content into a database and gives the ministry's staff a dashboard to edit it, so that changing a heading, a photo, an event or a shop item no longer needs a developer.

The editors are the ministry's non-technical staff. The site will run on a private VPS that the church is setting up for all of its infrastructure.

**Success criteria:**
- After the current content is loaded into the dashboard, every page looks the same as it does today. Screenshots taken before and after must match.
- An editor can change any page text, image, shop item, event, video edit or audio message, preview the change on the real page, publish it, and see it live on the next page load, with no developer involved.
- Components do not change, apart from the three small exceptions in §7.
- The dashboard blocks the mistakes that would break the layout or accessibility: a missing alt text, the wrong number of photos, unpaired accent markers, a duplicate URL slug.
- The public site keeps its Lighthouse targets: 90+ performance and 95+ accessibility on desktop.

### Decisions made during design

- **Payload CMS** (v3, MIT licence) is installed **inside this Next.js app**. The admin is at `/admin`.
  - **Contentful was rejected.** The free plan has hard caps (10 users, 100k API calls a month), the first paid plan costs about $300 a month, and its generic editor handles the accent headings poorly.
  - **A hand-built dashboard was rejected.** Logins, uploads, cropping, drafts, preview and cache refreshing would all have to be built and then maintained.
  - **Sanity (the Stage 1 plan) was dropped.** The user wants to own the data, and the church is getting its own server.
- **One app, not a separate admin app.** In one app, pages read the database directly through Payload's Local API, with no HTTP API in between. There is one thing to deploy, and preview is simpler.
- **What is editable:** anything that *says something about the ministry* is editable: headings, section labels, intros, paragraphs, quotes, stats, images, and lists of items. Anything that *operates the interface* stays in code: buttons, link labels, player and carousel controls, error and empty states, screen-reader labels, the menu, and the logo.
- **Audio messages are uploaded in the dashboard** and stored on the VPS. This settles the open item in §9 of the Media spec, unless the client decides otherwise (§13).
- **Accent headings are typed as text with asterisks**, for example `A voice of *grace* for this generation`, and Live Preview shows them in the site's fonts beside the form.
- **Paragraphs are plain text boxes**, where a blank line starts a new paragraph. There is no rich text editor, because the design has no bold text or links in body copy.
- **Drafts, a Preview button and version history** are included. Payload's side-by-side live preview is not, because every page component would have to change to support it.
- **A save clears the page's cache at once** with `revalidateTag(tag, { expire: 0 })`, so the editor's next refresh shows the change. The recommended `'max'` profile would serve one more stale page first.

### Out of scope

- Deployment scripts and a Dockerfile. They will be written once the VPS exists.
- A staging server.
- Saving newsletter signups or contact messages.
- Payments, checkout or stock.
- Editable menus, button labels and other interface text.
- Payload 4, which is still in canary. This stage stays on v3.

## 2. Versions and packages

| Item | Required | Current | Action |
|---|---|---|---|
| Node.js | `^24.22.3` | 24.13.0 (official installer at `/usr/local/bin`, nvm also installed) | Install the latest 24.x with nvm and make it the default. Add `.nvmrc` and `engines` in `package.json` |
| TypeScript | `6.0.3`+ | 5.9.3 | Upgrade to 6.x, then fix what `typecheck`, `lint`, `test` and `build` report **before** installing Payload |
| Next.js | `>=16.4.5 <17` | 16.5.0 | No change |
| React, React DOM | `^19.3.1` | 19.3.1 | No change |
| Postgres | any supported | none | Postgres 18 in Docker. The VPS runs the same major version |
| Package manager | npm, pnpm or yarn 2+ | npm | Stay on npm |

**Packages to add, with exact pinned versions:** `payload`, `@payloadcms/next`, `@payloadcms/db-postgres`, `graphql` (a peer dependency of `@payloadcms/next`), `sharp`, and `music-metadata` (reads an audio file's duration).

**Not added:** `@payloadcms/richtext-lexical`, because there are no rich text fields.

Payload releases often. Versions are pinned without `^`, and upgrades are done on purpose, one at a time.

## 3. Architecture

### 3.1 File layout

```
src/
  payload.config.ts          Payload config (the @payload-config path alias points here)
  payload-types.ts           generated from the config
  migrations/                Postgres migrations (committed)
  app/
    (site)/                  every current route, moved here unchanged:
                             layout.tsx, template.tsx, not-found.tsx, page.tsx,
                             about/, contact/, events/, media/, shop/, globals.css
      next/preview/route.ts       turns on Draft Mode (§3.4)
      next/exit-preview/route.ts  turns it off
    (payload)/               Payload's admin and REST API, copied from Payload's blank template
    global-not-found.tsx     the 404 for unmatched URLs (§3.5)
  cms/
    collections/             Images, AudioMessages, ShopItems, EventProgrammes, EventDates, VideoEdits, Users
    globals/                 SiteSettings, Home, WordForToday, About, Contact, EventsPage, ShopPage, MediaPage
    fields/                  accentHeading, paragraphs, slug, image: shared field builders
    components/              admin Logo and Icon, Images list cells
    hooks/revalidate.ts      clears cache tags on change
    access.ts                role rules
    validation.ts            pure validators (unit tested)
    seed/
      index.ts               the seed script (§6)
      data/                  today's src/content/*.ts files, moved here
      assets/                today's public/images and public/audio, moved here
  lib/
    cms/
      client.ts              one shared Payload instance
      queries.ts             plain Payload reads + mapping, with no Next cache (testable)
      map.ts                 Payload documents → the existing site types
    content.ts               the same getters as today, now cached wrappers over queries.ts
  content/
    types.ts                 unchanged, apart from ImageAsset (§4.4)
    ui.ts                    every interface word, in one place
```

### 3.2 How a page reads content

1. A page calls a getter in `src/lib/content.ts`, as it does today. The names and return types do not change.
2. The getter turns on caching (`"use cache"`, `cacheLife("max")`), tags the result (§3.3), and reads `draftMode()` to know whether to load drafts (§3.4).
3. It calls the matching function in `src/lib/cms/queries.ts`. That function reads from Payload through the Local API, passes the result through `map.ts`, and combines it with the interface words from `ui.ts`.
4. The page receives exactly the type it receives today.

The cache layer and the query layer are separate because Next's cache functions only run inside Next. Tests call `queries.ts` directly.

**Build:** with `cacheComponents` on, pages are prerendered at build time, so **the database must be reachable during `next build`**. This holds both in dev (Docker) and on the VPS.

### 3.3 Cache tags and clearing

Every collection and global clears a tag with its own slug when it is created, changed or deleted. The hook calls `revalidateTag(slug, { expire: 0 })` from Payload's `afterChange` and `afterDelete` hooks. These run inside Payload's API route, which is a Next route handler, so `revalidateTag` is allowed there. The seed script passes `context: { disableRevalidate: true }`, because it runs outside Next.

| Getter | Reads | Tags |
|---|---|---|
| `getSiteSettings`, `getSocialLinks` | `site-settings` | `site-settings` |
| `getHomeContent` | `home` | `home`, `images` |
| `getTeachings` | `home` (teachings list), `shop-items` | `home`, `shop-items`, `images` |
| `getWordForToday` | `word-for-today` | `word-for-today`, `images` |
| `getAboutContent` | `about`, `shop-items` (books) | `about`, `shop-items`, `images` |
| `getContactContent` | `contact` | `contact` |
| `getEventsContent`, `getPageIntro("events")` | `events-page` | `events-page`, `images` |
| `getEventProgrammes`, `getEventProgramme` | `event-programmes` | `event-programmes`, `images` |
| `getNextEvent` (`src/lib/next-event.ts`) | `event-dates` | `event-dates`, `event-programmes`, `images`; keeps `cacheLife("hours")` because it depends on the clock |
| `getShopContent` | `shop-page`, featured `shop-items` | `shop-page`, `shop-items` |
| `getShopItems`, `getShopItem` | `shop-items` | `shop-items`, `images` |
| `getMediaPageContent` (new) | `media-page` | `media-page` |
| `getMediaLibrary` (`src/lib/media.ts`) | YouTube feed, `video-edits`, `audio-messages` | `youtube`, `video-edits`, `audio-messages`, `images` |

The site runs as one `next start` process, so Next's default on-disk cache is enough. No shared cache handler is needed, according to the self-hosting guide in `node_modules/next/dist/docs/app/guides/self-hosting.md`.

### 3.4 Drafts and preview

- Every global, and every collection except Images and Users, has `versions: { drafts: true, maxPerDoc: 20 }`. Editors **Save draft**, **Preview**, then **Publish**, and can **Restore** any of the last 20 versions.
- **Preview** opens `/next/preview?path=/shop/solitude`. The route handler:
  1. checks that the request comes from a logged-in Payload user (`payload.auth` with the request headers). The admin is on the same site, so its login cookie is sent with the request and no shared secret is needed;
  2. checks that `path` is a path on this site: it resolves `new URL(path, request.url)` and redirects only if the result has the request's own origin. This stops anyone using the route to redirect elsewhere. A plain "starts with `/` and not `//`" test is not enough, because browsers read `/\evil.com` as `//evil.com`;
  3. turns on Draft Mode and redirects to `path`.
- The getters read `(await draftMode()).isEnabled` inside their `"use cache"` scope, which Next allows, and pass `draft` to Payload. In Draft Mode, Next re-runs cached functions on every request and saves nothing, so visitors keep seeing the published version.
- A small "Previewing drafts · Exit" banner appears while Draft Mode is on. It is rendered inside `<Suspense>` so pages stay prerendered. **Exit** sends a POST to `/next/exit-preview`.

### 3.5 The 404 page with two root layouts

The site and the admin each need their own root layout, so there is no single layout to build the 404 from.
- Unmatched URLs are handled by `src/app/global-not-found.tsx`, with `experimental.globalNotFound: true` in `next.config.ts`. It renders the site's shell (fonts, `globals.css`, navbar, footer) and the current 404 content.
- `notFound()` calls inside the site, such as an unknown shop slug, still use `(site)/not-found.tsx`.

### 3.6 Files: images and audio

- Uploads are saved under `UPLOADS_DIR`: `images/` and `audio/`. In dev this is `./media`, which git ignores.
- **Images** use Payload's own file URL (`/api/images/file/<name>`). The Images collection has public read access, so these URLs work for visitors. `next/image` resizes them, as it does today, and Payload only makes a thumbnail for the admin.
- **Audio** needs HTTP Range requests (status `206`) so listeners can skip ahead. Payload's file route supports them as of 3.95.0, the version this stage pins: it answers a Range request with `206`, an unsatisfiable range with `416`, and rejects any file name that tries to leave the upload folder. So audio also uses Payload's own file URL (`/api/audio-messages/file/<name>`), and there is no custom audio route.
  - Visitors may read **published** audio messages only (read access is `true` for a logged-in user, otherwise `_status` equals `published`). Payload applies the same rule to the file URL, so the file of an unpublished message is not served either.
- **Upload limits:** images up to 20 MB, which is Payload's default; audio up to 200 MB. Payload's request limit is set in the root config (`upload.limits.fileSize`), not per collection, so it is raised to 200 MB there, and the Images collection checks its own 20 MB limit in a hook. Supported formats:
  - images: JPEG, PNG, WebP and AVIF;
  - audio: MP3, M4A/AAC and WAV.

## 4. Content model

### 4.1 Globals (one of each)

| Global (slug) | Editable fields |
|---|---|
| **Site settings** (`site-settings`) | Full name (title, first, last); site description for search engines; phone; email; office (name, address lines, Google Maps search text, Google place ID); Give link URL; scripture text and reference; footer line; social links: an ordered list of platform (Instagram, YouTube, Facebook, X or TikTok), handle and URL |
| **Home** (`home`) | Hero section label, tagline and portrait. Meet section: side label, label, heading, paragraphs, **exactly 4** stats (value, suffix, label), portrait. Teachings section: label, heading, intro, and an ordered list where each entry is either a **Book** (pick a shop item; its title, blurb and mockup are used) or a **Video series** (title, blurb, image). Mission words; mission quote (accent heading). Newsletter heading and text. Social section: label, heading, text, **exactly 6** collage photos |
| **Word for Today** (`word-for-today`) | Title, date, excerpt, image, link |
| **About** (`about`) | Hero portrait, **exactly 8** collage photos, and line. Story: side label, heading, paragraphs, portrait. Quote (accent heading). Journey: label, heading, milestones (year, title, description), shown oldest first. Books: label and heading; the books themselves come from Shop items. Closing heading |
| **Contact** (`contact`) | Hero label, title and intro. Default email subject and default WhatsApp message. Topics: label, heading, intro, and items (title, blurb, email subject, pre-filled message, optional link with label and URL). Visit: label, heading, intro. Follow: label, heading, intro |
| **Events page** (`events-page`) | Intro title (accent heading), intro text, images, "coming soon" text, and the programme pages' "coming soon" text |
| **Shop page** (`shop-page`) | Title, description, featured item (pick a shop item) and its label, the Books section label and heading, the Resources section heading and the courses and series group names, closing section (heading, text, email subject), notice |
| **Media page** (`media-page`) | Title, description, the heading shown when YouTube fails to load, the subscribe band's heading and text |

### 4.2 Collections

| Collection (slug) | Fields |
|---|---|
| **Images** (`images`) | The file; **alt text (required)**; focus point. Public read |
| **Shop items** (`shop-items`) | Kind (book, course or series); URL slug; heading (accent heading); title (**filled in from the heading**, read-only); blurb; year; meta line (**required** for courses and series); cover style (one of the five designs); front cover image (optional); **book mockup** (books only, used on About and Home); formats (**at least 1**: label, ₦ price, $ price, note, and buy options, **at least 1**, each a store link with label, detail and URL, a WhatsApp option with label and detail, or an email option with label and detail); description (paragraphs); details (label and value pairs); contents (list of lines); excerpt (optional accent heading) |
| **Event programmes** (`event-programmes`) | URL slug; heading (**exactly one** accent); title (filled in from the heading); short name; blurb; image. **Drag-and-drop order** (`orderable: true`) sets the menu order |
| **Event dates** (`event-dates`) | Title; date and time (Africa/Lagos); location; image; programme (optional link to a programme) |
| **Video edits** (`video-edits`) | YouTube ID (required, unique, checked to be a valid ID); optional title, heading, summary, frame (Still 1, Still 2, Still 3, or Custom image plus an image), preview start in seconds, and hide |
| **Audio messages** (`audio-messages`) | The audio file; title; heading (accent heading); recorded date and time; cover style (one of the five designs); duration (**read from the file**, read-only); "show Placeholder note" switch. Visitors may read published messages only (§3.6): with drafts on, plain public read would let anyone fetch unpublished messages through `/api/audio-messages?draft=true` |
| **Users** (`users`) | Name, email, password, role (Admin or Editor) |

### 4.3 What stays in code (`src/content/ui.ts`)

- The wordmark, the menu and the Events mega menu's words, the time zone, and the Give button's label.
- Button and link labels: the hero CTAs, "Learn more about Rev. Stella", "Upcoming events", "Explore messages" and so on.
- The shop's `kinds` and `ui` words, the book count words ("title" and "titles"), and `coverAuthor`.
- The media page's labels, row names, "See all on YouTube", "Watch on YouTube", the audio error, and the artist name.
- The contact channel labels and actions.
- The YouTube channel ID and links.
- The platform display names for social links: the editor picks "Instagram", and the label comes from code.

### 4.4 Field formats

**Accent heading:** a single-line text field.
- Asterisks mark the accent runs: `Raising a *Balanced* Child`.
- **Validation:**
  - not empty;
  - an even number of `*`;
  - no empty pair (`**`).
  - Shop item headings need at least one accent, and programme headings exactly one.
- **Parsing:** `map.ts` splits on `*`. Odd-numbered pieces are accent parts, and empty pieces are dropped. The result is the existing `RichHeading` type.
- **Formatting:** `formatAccentHeading` is the reverse, used by the seed. A round-trip test checks that the two are exact opposites.
- **Preview:** Live Preview shows the heading on the real page. An `AccentHeadingPreview` under the field did this at first; it was removed because, under `cacheComponents`, a field component in the edit form can blank the whole dashboard while it loads (live preview spec §3.1).

**Paragraphs:** a text area. On read, the text is split on one or more blank lines, each paragraph is trimmed, and empty ones are dropped. The seed joins paragraphs with one blank line.

**Slug:** filled in from the title the first time it is saved, and editable after that. It must be unique, and may use only lowercase letters, numbers and hyphens. The hint says that changing it changes the page's address.

**Image:** a link to an Images document. `ImageAsset` gains optional fields, so nothing that uses it breaks:

```ts
export type ImageAsset = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** The editor's focus point, as percentages from the top left. */
  focal?: { x: number; y: number };
};
```

`Photo.tsx` sets `object-position: x% y%` when `focal` is present.

### 4.5 Validation rules (enforced in the dashboard)

Each rule is a pure function in `src/cms/validation.ts`. Most of these are checks that `src/lib/content.test.ts` and `src/content/shop.test.ts` make today.

| Rule | Where |
|---|---|
| Alt text required | Images |
| Exactly 4 stats | Home → Meet |
| Exactly 6 collage photos | Home → Social |
| Exactly 8 collage photos | About → Hero |
| Accent heading format (§4.4) | every accent heading |
| Unique, URL-safe slug | Shop items, Event programmes |
| Meta line required for courses and series | Shop items |
| At least one format; at least one buy option per format; format labels unique within an item; a store option needs a URL | Shop items |
| Featured item must be published | Shop page |
| Valid, unique YouTube ID | Video edits |
| Social link URL must be `https://` | Site settings |

Before writing the validators, the plan checks the exact tile counts against the `TILES` constants in `Social.tsx` and `AboutHero.tsx`.

## 5. Editing experience

**Sidebar groups**, in plain language:

| Group | Contains |
|---|---|
| Pages | Home, About, Contact, Events page, Shop page, Media page |
| Site | Site settings, Word for Today |
| Shop | Shop items |
| Events | Event programmes, Event dates |
| Media | Images, Video edits, Audio messages |
| Admin | Users |

Every field has a one-line hint written for a non-technical editor. The login screen and the admin's corner logo show the REV. *Stella* wordmark.

**Roles and access**

| Action | Admin | Editor | Public |
|---|---|---|---|
| Read published content | ✓ | ✓ | Local API only (the site), plus Images and published Audio messages (their documents and file URLs) |
| Create, edit, publish, delete content | ✓ | ✓ | |
| Manage users | ✓ | Own account only | |

- Payload's REST API stays closed to the public, except for those two collections: its default is that a logged-in user is required. The site does not use it.
- The first admin is created by the seed.
- Password-reset emails need an email service. Until the VPS has one, an admin resets passwords by hand.

## 6. Moving the current content in (`npm run seed`)

1. **Make the data consistent first.** The Home teachings and the shop give the same books different blurbs, which differ only by a full stop. The seed data uses the shop's version, because books are now stored once.
2. Move `src/content/*.ts` (except `types.ts`) to `src/cms/seed/data/`, and move the interface words into `src/content/ui.ts`.
3. Move every image and audio file the content uses from `public/images` and `public/audio` to `src/cms/seed/assets/`. Nothing outside the content files references them.
4. The seed script uses Payload's Local API outside Next, as in Payload's "Using Payload outside Next.js" guide. It:
   - **refuses to run if the database already has content**, unless `--reset` is passed, so it can never overwrite the church's live content;
   - uploads each image once, matched by its source path, with its current alt text;
   - creates the shop items, programmes, event dates, video edits (currently none) and the five placeholder audio messages;
   - fills in every global, converting headings to `*accent*` text and paragraph lists to blank-line text;
   - creates the first admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD`;
   - passes `context: { disableRevalidate: true }` on every write.

## 7. Changes to existing code

| File | Change |
|---|---|
| `src/app/*` | Moved into `src/app/(site)/`. URLs are unchanged |
| `src/app/global-not-found.tsx` | New (§3.5) |
| `next.config.ts` | Wrapped with `withPayload`, keeping `cacheComponents`, `partialPrefetching`, the YouTube image pattern and the Turbopack CSS rule. Adds `experimental.globalNotFound` |
| `tsconfig.json` | The `@payload-config` alias |
| `src/lib/content.ts` | Bodies become cached wrappers over `queries.ts`. Adds `getMediaPageContent` |
| `src/lib/next-event.ts` | Reads Event dates from Payload |
| `src/lib/media.ts` | Video edits and audio come from Payload. The YouTube feed is unchanged |
| `src/content/types.ts` | `ImageAsset` gains optional `width`, `height` and `focal` |
| `src/content/teachings.ts` → `src/lib/teachings.ts` | `teachingHref` moves; the data moves to the seed |
| **`src/components/ui/Photo.tsx`** | **Component change 1:** the focus point sets `object-position` |
| **`SubscribeBand.tsx`, `Spotlight.tsx`, `src/app/(site)/media/page.tsx`** | **Component changes 2 and 3:** the now-editable media text arrives as props instead of being imported |
| Components importing `mediaContent` (`ContinueListening`, `DockedPlayer`, `AudioPlayerProvider`, `ShortsViewer`, `NowPlayingSheet`, `Theater`) | The import path changes to `@/content/ui`. No other change |
| `public/images`, `public/audio` | Content files move to the seed assets |
| `package.json` | `engines`, pinned Payload packages, scripts: `db:up`, `seed`, `payload`, `generate:types`, `test:integration` |
| New files | `.nvmrc`, `docker-compose.yml`, `.env.example`, and `.gitignore` entries for `media/` |

## 8. Dev setup

- **`docker-compose.yml`:** Postgres 18 on port **5433**, so it can't clash with other local databases, with a named volume and two databases: `revstella` for dev and `revstella_test` for integration tests.
- **`.env.example`:** `DATABASE_URL`, `DATABASE_URL_TEST`, `PAYLOAD_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `UPLOADS_DIR`.
- **Daily routine:** `docker compose up -d`, then `npm run dev`, then open `http://localhost:3000/admin`. On a new machine, run `npm run seed` once first.
- **Database changes:**
  - in dev, Payload updates the schema automatically;
  - before a deploy, `npm run payload migrate:create` writes a migration into `src/migrations/`, which is committed;
  - the VPS runs `payload migrate` before `next start`.

  Payload's docs warn against mixing automatic schema updates and manual migrations on the same database.

## 9. Production (VPS checklist)

This is for whoever sets up the church's server. Deployment scripts come later.

- Node 24, matching `.nvmrc`, and Postgres 18.
- **nginx** in front, with HTTPS (Let's Encrypt) and `client_max_body_size 200m`, so audio uploads aren't blocked by nginx's 1 MB default.
- One `next start` process, kept running by systemd, PM2 or Docker.
- `next build` runs where the database is reachable.
- On each deploy, `payload migrate` runs before the site starts.
- `UPLOADS_DIR` points at a folder that persists across deploys.
- **Nightly backups** of the database (`pg_dump`) and of `UPLOADS_DIR`, **copied off the VPS**. Together they are the whole site's content.
- Optional: SMTP details for password-reset emails.

## 10. Risks

1. **The Payload admin with `cacheComponents: true` (highest risk).** The site needs `cacheComponents` (`next-event.ts` and the YouTube feed use `"use cache"`). Payload's docs say the admin works with it but full compatibility is not guaranteed, and there are open v3 issues:
   - #19954: opening a document from the list view loops in dev ("Maximum update depth exceeded"). It is fixed on the v4 line, and a backport is requested;
   - #19268: a relationship table blanks the admin.

   **Gate:** the first task after the upgrades is a spike on the exact pinned versions, in both `next dev` and a production build. It tests:
   - logging in;
   - opening a document from a list;
   - editing and saving a global;
   - uploading an image;
   - picking a relationship;
   - browser back;
   - Save draft, Preview and Publish.

   **If it fails in dev only:** apply the v4 fix (a small guard) with `patch-package` until the backport ships.

   **If it fails in production:** stop and decide with the user. The fallback is to run the admin as a small separate Next app without `cacheComponents`, sharing `src/cms`. The site keeps the Local API, and saves notify it through a secret-protected route that clears the cache.
2. **TypeScript 6 changes defaults.** It is upgraded and fixed on its own, before Payload, so any breakage is clearly from the upgrade.
3. **Audio seeking.** This relies on Payload's file route handling Range requests (§3.6). The plan checks it with `curl -H "Range: bytes=0-1"`, which should return `206`, and re-checks it whenever Payload is upgraded.
4. **The build needs the database.** This is true in dev and on the VPS (§3.2). It would matter if a CI build were added later.
5. **Payload's release pace.** Versions are pinned, and upgrades are done one at a time with the full test run.

## 11. Testing and verification

| Test | Database? | Checks |
|---|---|---|
| Seed data checks (existing tests, moved) | No | Today's checks (unique slugs, every book has a shop item, counts, alt text), now run against the seed data. `images.test.ts` checks the seed assets instead of `public/` |
| Validators | No | Every rule in §4.5, with valid and invalid cases |
| Mapping | No | Accent heading parse and format round trip; paragraphs; images with focus point; books from shop items for About and Home; merging with `ui.ts` |
| Cache clearing | No | Each collection and global clears its own tag on change and delete, and clears nothing when `disableRevalidate` is set (`next/cache` mocked) |
| **Round trip** (`npm run test:integration`) | Yes, `revstella_test` | Reset, seed, read everything through `queries.ts`, and compare with the seed data. Everything must be equal, except that image and audio URLs are checked to point at uploaded files with the right original names |
| Audio files | Yes | Through Payload's file URL, a Range request returns `206` with the right bytes, and a logged-out request for an unpublished message's file is refused |
| **Screenshots** (Puppeteer) | Yes | Every page at 390px and 1440px with reduced motion on, taken **before** the move (baseline) and after seeding. They must match |
| Admin flows (Puppeteer) | Yes | Edit the Home heading → Save draft → Preview shows the draft while a logged-out visitor sees the published heading → Publish → a refresh shows it live. Upload an image without alt text → blocked. Shop item with no format → blocked |

`npm test` still needs no database. `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:integration` and `npm run build` must all pass. Lighthouse keeps the Stage 1 targets.

## 12. Order of work

The plan follows this order:
1. Upgrades.
2. The `cacheComponents` spike (gate).
3. Baseline screenshots.
4. Route groups and Payload install.
5. Collections and globals.
6. Mapping and getters.
7. Seed.
8. Preview and drafts.
9. Audio file checks.
10. The tests above.

## 13. Open items (from the client)

- Confirm that audio messages are uploaded in the dashboard, rather than coming from a podcast host feed.
- Who the editors are, so their accounts can be created.
- Details of the VPS: who sets it up, the operating system, and whether it uses Docker.
- Where the off-site backups go.
- Whether to add an email service, for password resets and for later newsletter or contact form work.
