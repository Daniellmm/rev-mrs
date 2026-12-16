# Rev. Stella — ministry website

A personal ministry site for Rev. Stella: Home, About, Media, Shop and Events. Black-and-white
layouts with full-colour photos and a red highlight in the navbar.
Built with Next.js 16 (App Router), Tailwind CSS 4, GSAP + ScrollTrigger and Lenis.

This is **Stage 2**: the content is edited in a dashboard at `/admin` (Payload CMS, running inside
this app, on Postgres). The Media, Shop and Events pages are filled in during Stage 3.

## Running locally

Requires Node 24 (see `.nvmrc`) and Docker, for the Postgres database.

```bash
cp .env.example .env   # then set PAYLOAD_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
npm install
npm run db:up          # Postgres 18 on port 5433
npm run seed           # first time only: loads the site's content and creates your admin login
npm run dev            # http://localhost:3000, and the dashboard at http://localhost:3000/admin
```

## Content dashboard

### Every day

`npm run db:up`, then `npm run dev`, then open <http://localhost:3000/admin> and sign in with
`ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`.

- **Pages** holds one entry per page: Home, About, Contact, Events, Shop and Media.
- **Site** holds Site settings (name, contact details, social links, footer) and the Word for Today.
- **Shop**, **Events** and **Media** hold the lists: shop items, events, images,
  audio messages and video edits. **Admin** holds the dashboard's users.
- Pages and items show the real page beside the form (phone, tablet or desktop size) and save
  themselves as you type. Those saves are drafts: visitors see nothing until **Publish changes**.
  **Preview** opens the same drafts in a new tab, with a "Previewing drafts" banner and **Exit**;
  on a phone or small tablet, where there is no room beside the form, that is the way to see them.
  Audio messages keep **Save draft**, since the file comes first. A new item's address follows its
  heading until it is first published. Each entry keeps its last 20 versions, and any of them can be
  restored.
- In headings, asterisks mark the words drawn in the accent style: `A voice of *mercy*`.
- Menus, button words and screen-reader text are part of the design, not the content. They stay in
  `src/content/ui.ts`.

### The seed

`npm run seed` fills an empty database with the site's starting content, from `src/cms/seed/data/`
(the words) and `src/cms/seed/assets/` (the photos and audio), and creates the admin login from `.env`.
It refuses to run when the database already has content. `npm run seed -- --reset` deletes
**everything** in the dashboard first, uploads included, so only use it on a database you mean to wipe.

### Uploads

Uploaded photos and audio are saved under `UPLOADS_DIR` (default `./media`, which git ignores), in
`images/` and `audio/`. The database and this folder together are the whole site's content: back up both.
Photos can be up to 20 MB (JPEG, PNG, WebP or AVIF) and audio up to 200 MB (MP3, M4A/AAC or WAV).

### Database changes

In development, Payload updates the database's tables automatically when the content model changes.
Before a deploy, `npm run payload migrate:create <name>` writes a migration into `src/migrations/`, to be
committed; the server runs `npx payload migrate` before `next start`. Don't mix the two on one database.
Live Preview added `20261212_142748_live_preview_autosave`: run `npx payload migrate` on the VPS after
pulling it.
The Events pages added `20261216_102512_events_pages` (new event-date and programme fields, and the
Events page's words): run `npx payload migrate` on the VPS after pulling it.
The Events list replaced programmes with `20261216_112323_events_list`: run `npx payload migrate` on
the VPS after pulling it. **It permanently deletes every Event programme in the database.**

### Tests

```bash
npm test                 # unit tests; no database needed
npm run lint && npm run typecheck
npm run test:integration # needs `npm run db:up`; resets and reseeds the revstella_test database
```

The end-to-end tests drive a production build running on the test database:

```bash
npm run db:up
set -a && . ./.env && set +a
export DATABASE_URL="$DATABASE_URL_TEST" UPLOADS_DIR=./media-test
npm run seed -- --reset
npm run build && npx next start -p 3100     # leave running
# in a second shell:
E2E_BASE_URL=http://localhost:3100 npm run test:e2e
```

Seed again before the end-to-end tests whenever `npm run test:integration` has run since: it replaces
the test database's admin login. Building against the test database overwrites `.next`, so run
`npm run build` again with the plain `.env` before serving the dev site with `npm start`.

### Production

The server checklist (HTTPS, nginx's upload limit, migrations, backups) is in
[spec §9](docs/superpowers/specs/2026-12-10-payload-cms-design.md#9-production-vps-checklist).
Preview needs HTTPS: Next's draft-mode cookie is marked `Secure`.

## Photos of Rev. Stella

Her own photos are uploaded in the dashboard's Images. The seed's copies are in
`src/cms/seed/assets/images/rev/`, cropped from event photos with the event graphics cut off:
the Home hero cut-out, the Home "Meet" portrait, and the About page's header and story portraits.

- `hero-cutout.png` is a portrait with the background removed (transparent PNG), made with macOS's
  built-in person segmentation (Vision). Where her arm ran off the photo's edge, that edge fades out.
  The name letters that cross her are drawn as outlines automatically.
- If the cut-out's width or height changes, update `aspect-[1024/1058]` in
  `src/components/sections/home/Hero.tsx` to match.

### Making a new cut-out or portrait

The scripts in `scripts/photos/` run on a Mac (macOS 12 or later, with Xcode's command line tools for
`swift`). Nothing is uploaded. Positions and sizes are in pixels, measured from the photo's top-left corner.

```sh
# 1. Crop off anything that isn't her, such as event graphics: x y width height
swift scripts/photos/crop.swift photo.jpg /tmp/1.png 0 0 1024 1125
# 2. Remove the background; /tmp/preview.jpg shows the result on red, to check the edges
swift scripts/photos/cutout.swift /tmp/1.png /tmp/2.png /tmp/preview.jpg
# 3. Only if her arm or shoulder runs off the right edge: fade that edge out over 110px
swift scripts/photos/fade-right.swift /tmp/2.png /tmp/3.png 110
# 4. Trim the empty space above her head
swift scripts/photos/crop-top.swift /tmp/3.png hero-cutout.png
```

Then upload the result in the dashboard (Images), with alt text, and pick it on the page that uses it.
For a regular portrait, step 1 alone is enough, saved as a `.jpg` in 4:5 proportions (width ÷ height = 0.8):
`swift scripts/photos/crop.swift photo.jpg meet-portrait.jpg 40 0 920 1150`.

## Replacing placeholder photos

Every photo seeded from `src/cms/seed/assets/images/placeholders/` is a stand-in of someone who is
**not** Rev. Stella. All of them must be replaced before launch. `CREDITS.md` in that folder lists where
each one came from.

- In the dashboard, upload the new photo to Images with alt text that describes it, then pick it in
  place of the stand-in on each page that uses it.
- The dashboard won't delete a photo that a page still uses, so remove the stand-in last.

## Not wired up yet

- **Newsletter form:** it validates the email and says thank you, but nothing is saved or sent.
- **Social links:** every profile shows `@handle` and links to `#`.
- **Give link (footer):** links to `#` until a giving page or provider is chosen.
- **Contact details:** the phone number and email in Site settings are placeholders.
- **Shop buying:** every store link is `#`; WhatsApp and email links use the placeholder contact details. How Rev. Stella sells is still to be decided.
- **Events:** `/events` lists upcoming events; each event's button opens its own website or registration page, set per event in the dashboard.
# rev-mrs
