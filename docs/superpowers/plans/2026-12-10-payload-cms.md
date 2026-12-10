# Content Dashboard (Payload CMS) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move every piece of site content from `src/content/*.ts` into Payload CMS 3.95.0, running inside this Next.js app at `/admin` on Postgres 18. Staff can edit, preview and publish the content, and the public site looks exactly as it does today.

**Architecture:** The site and the admin are two route groups with their own root layouts. Pages keep calling the getters in `src/lib/content.ts`. Each getter is a `"use cache"` wrapper that reads Payload's Local API through `src/lib/cms/queries.ts`, then maps the documents back to the existing site types with `src/lib/cms/map.ts`. Saves clear cache tags with `revalidateTag(tag, { expire: 0 })`. Draft Mode serves drafts to logged-in editors.

**Tech Stack:** Next.js 16.5.0 (App Router, `cacheComponents`), React 19.3.1, TypeScript 6.0.x, Payload 3.95.0 with `@payloadcms/db-postgres`, Postgres 18 in Docker, Vitest 5, Puppeteer, Node 24.24.0 via nvm, npm.

**Spec:** `docs/superpowers/specs/2026-12-10-payload-cms-design.md` (commits `7e3d052` and `e70e8b2`). Read it before starting any task. The plan cites it as "spec §N".

## Global Constraints

- **AGENTS.md:** Next.js 16.5 has breaking changes. Before writing Next code, read the guide in `node_modules/next/dist/docs/` that the task names. `cacheComponents: true` and `partialPrefetching: true` stay on.
- Node `^24.22.3` in `engines`. Install **24.24.0** (the latest 24.x on 2026-12-10) with nvm, and pin it in `.nvmrc`. Use npm only: no pnpm, no yarn.
- TypeScript `~6.0.3`. The `~` keeps it inside 6.0.x, because typescript-eslint 8.74 supports `>=4.8.4 <6.1.0`.
- Next.js stays `16.5.0`, and React and React DOM stay `19.3.1`.
- Pin these exactly, with no `^` or `~`: `payload`, `@payloadcms/next`, `@payloadcms/db-postgres` and `@payloadcms/ui` at `3.95.0`; `graphql` at `16.15.0` (the peer range is `^16.8.1`, so not 17); `sharp` at `0.35.6` (matches Next's `^0.35.6`); `music-metadata` at `13.2.2`. Do not install `@payloadcms/richtext-lexical` or any Payload 4 package. `@payloadcms/ui` is listed because our admin components import from it.
- Dev database: Postgres 18 in Docker, published on `127.0.0.1:5433`, with databases `revstella` (dev) and `revstella_test` (integration and e2e).
- `npm test` needs no database. A task that touches code ends with `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all passing, plus `npm run test:integration` once it exists (Task 11 on). From Task 4 on, `npm run build` needs `npm run db:up` first.
- Components do not change, except: `Photo.tsx` (focus point); `SubscribeBand.tsx`, `Spotlight.tsx` and `(site)/media/page.tsx` (media text arrives as props); and import paths changing to `@/content/ui` (spec §7). New shared pieces (`SiteShell`, `NotFoundContent`, `PreviewBanner`) are allowed.
- Do not change files outside the repo (`~/.zshrc`, `~/.npmrc`, `/usr/local`) without asking the user (Task 1).
- Every cache clear calls `revalidateTag(tag, { expire: 0 })`. Every write from the seed or the tests passes `context: { disableRevalidate: true }`.
- Every dashboard field has a one-line hint written for a non-technical editor. Validation messages say what to fix, in plain words.
- No deployment scripts, no app Dockerfile, no staging setup (spec §1).
- Commit at the end of each task, or at each "Commit" step. Never use `git add -A` or `git add .`: add the paths the task names. End every commit message with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Lighthouse (desktop): performance ≥ 90 and accessibility ≥ 95 on every page.

## Review Focus

1. **Never-published content reaches visitors.** A shop item, programme, event date, video edit or audio message saved only as a draft must not show anywhere on the public site: not in a list, not at its own URL, not through a relationship (featured item, Home book, event → programme), and not through its audio file. In Payload a never-published document sits in the main table with `_status: "draft"`, and the Local API ignores access rules, so every collection read outside Draft Mode must filter on `_status`. Tests: Task 10 (`isVisible` in map) and Task 12 (integration).
2. **Pasted text.** Text pasted from Word or Google Docs (Windows `\r\n` line endings, lines holding only spaces, blank lines at the start or end) must still split into the right paragraphs and lines. Spaces next to the asterisks in an accent heading are kept exactly as typed. Tests: Task 5.
3. **Removing something a page points at.** Deleting or unpublishing the featured item, a book used in Home's Teachings, or an event's programme must leave every page rendering: the featured slot falls back to the newest book, the Teachings entry is dropped, and the event card links to `/events`. Deleting every programme or every shop item must still let `next build` pass. With Cache Components, an empty `generateStaticParams` is a build error. Tests: Task 10 (map) and Task 12 (`slugParams`).
4. **Deleting an image that is still in use** is refused, with a message naming where it is used, so no page loses a photo. Tests: Task 8 (`imageIdsIn`) and Task 12 (integration).
5. **Real audio uploads.** File names with spaces or accents; open-ended (`bytes=1000-`) and suffix (`bytes=-500`) ranges, which Safari sends; and an out-of-range request (`416`). Tests: Task 14.

---

## File map

| Path | Responsibility | Task |
|---|---|---|
| `.nvmrc`, `.npmrc` (`engine-strict=true`) | Node version and the engine check | 1 |
| `docker-compose.yml`, `docker/postgres/init/01-test-db.sql`, `.env.example` | Dev database | 2 |
| `docs/superpowers/spikes/2026-12-10-payload-cache-components.md` | Gate report | 2 |
| `scripts/screenshots.mjs`, `scripts/compare-screenshots.mjs` | Capture and compare screenshots | 3 |
| `src/app/(site)/**`, `src/app/(payload)/**`, `src/app/global-not-found.tsx`, `src/app/fonts.ts` | Route groups and the 404 | 4 |
| `src/components/layout/SiteShell.tsx`, `src/components/layout/NotFoundContent.tsx` | Shell and 404 body, shared by `(site)` and the global 404 | 4 |
| `src/payload.config.ts`, `src/payload-types.ts` (generated), `src/cms/env.ts` | Payload config | 4, 8, 9 |
| `src/lib/cms/text.ts` | Accent headings, paragraphs, lines, slugs, dates (pure) | 5 |
| `src/cms/validation.ts` | Every rule in spec §4.5 (pure) | 5 |
| `src/cms/access.ts`, `src/cms/hooks/*.ts`, `src/cms/fields/*.ts`, `src/cms/collections/*.ts` | Collections | 8 |
| `src/cms/globals/*.ts`, `src/cms/components/*.tsx` | Globals and admin look | 8, 9 |
| `src/content/ui.ts` | Every interface word (spec §4.3) | 6 |
| `src/cms/seed/data/*.ts` (+ tests) | Today's content, typed as the site types | 6 |
| `src/lib/teachings.ts` | `teachingHref` | 6 |
| `src/lib/cms/map.ts`, `src/lib/cms/queries.ts`, `src/lib/cms/client.ts` | Payload → site types | 10 |
| `src/cms/seed/seed.ts`, `src/cms/seed/index.ts`, `src/cms/seed/assets/**` | Seed | 11, 12 |
| `vitest.integration.config.mts`, `src/test/*.ts`, `*.int.test.ts` | Database tests | 11, 12 |
| `src/lib/content.ts`, `src/lib/next-event.ts`, `src/lib/media.ts`, `src/lib/static-params.ts` | Cached getters | 12 |
| `src/lib/cms/preview.ts`, `src/app/(site)/next/{preview,exit-preview}/route.ts`, `src/components/layout/PreviewBanner.tsx` | Preview | 13 |
| `vitest.e2e.config.mts`, `src/e2e/*.e2e.test.ts` | Tests against a running server | 14, 15 |
| `src/migrations/*` | Initial migration for the VPS | 16 |

**Departures from spec §3.1**, each needed for the reason given:
- `src/content/youtube-snapshot.ts` stays where it is: it is a runtime fallback, not CMS content.
- `favicon.ico` stays at `src/app/`: Next only reads a favicon from the top level of `app/`.
- The pure text helpers live in `src/lib/cms/text.ts`, so `map.ts`, the validators, the hooks and the seed share one copy.
- §12 lists "Mapping and getters" before "Seed". This plan writes the mapping first (Task 10) but switches the getters over after the seed (Task 12), so the build never runs against an empty database.

## Running against the test database (used by Tasks 14 to 16)

```bash
npm run db:up
set -a && . ./.env && set +a
export DATABASE_URL="$DATABASE_URL_TEST" UPLOADS_DIR=./media-test
npm run seed -- --reset
npm run build && npx next start -p 3100     # leave running
# in a second shell:
E2E_BASE_URL=http://localhost:3100 npm run test:e2e
```

Building against the test database overwrites `.next`. Run `npm run build` again, with the plain `.env`, before using the dev site.

---

### Task 1: Upgrade Node and TypeScript

**Files:**
- Create: `.nvmrc`, `.npmrc`
- Modify: `package.json`, `package-lock.json`, `tsconfig.json`, and any source file the type checker reports

**Interfaces:**
- Produces: Node 24.24.0 on PATH, `engines.node: "^24.22.3"`, `typescript: "~6.0.3"`. All later tasks rely on these.

- [ ] **Step 1: Install Node with nvm**

```bash
export NVM_DIR="$HOME/.nvm"; . "$NVM_DIR/nvm.sh"
nvm ls-remote 24 | tail -1          # expect v24.24.0 or newer; use the newest 24.x it shows
nvm install 24.24.0
nvm alias default 24.24.0
```

- [ ] **Step 2: Check which Node a new shell finds, and stop if it is wrong**

Run: `zsh -lic 'command -v node; node -v'`
Expected: `$HOME/.nvm/versions/node/v24.24.0/bin/node` and `v24.24.0`.

This machine has two known problems:
- `~/.zshrc` loads nvm on lines 1–4, then runs `eval "$(/usr/local/bin/brew shellenv)"` on line 32. That puts `/usr/local/bin` ahead of nvm, so the installer's Node 24.13.0 wins.
- `~/.npmrc` sets `prefix=/Users/mmac/.npm-global`, and nvm refuses to switch versions while it is set.

If the check fails, **stop and ask the user**, offering these fixes:
- (a) Move the nvm lines below the `brew shellenv` line in `~/.zshrc`, or remove the installer's Node. The user runs that themselves with sudo: `sudo rm /usr/local/bin/{node,npm,npx,corepack} && sudo rm -rf /usr/local/lib/node_modules/{npm,corepack} /usr/local/include/node`.
- (b) Run `nvm use --delete-prefix 24.24.0` to drop the `prefix` line. Global CLIs already in `~/.npm-global/bin` keep working, because `~/.zshrc` line 63 keeps that folder on PATH.

Until it is fixed, run every command in this plan in a shell where `node -v` prints `v24.24.0` (`nvm use 24.24.0`).

- [ ] **Step 3: Pin the Node version in the repo**

- `.nvmrc`: `24.24.0`
- `.npmrc`: `engine-strict=true`
- `package.json`: `"engines": { "node": "^24.22.3" }`

- [ ] **Step 4: Reinstall and check the baseline under the new Node**

Run: `rm -rf node_modules && npm ci && npm run typecheck && npm run lint && npm test && npm run build`
Expected: all pass. Nothing has changed in the code yet.

- [ ] **Step 5: Commit**

```bash
git add .nvmrc .npmrc package.json package-lock.json
git commit -m "chore: Node 24.24.0 via nvm, with engines and .nvmrc"
```

- [ ] **Step 6: Upgrade TypeScript**

Run: `npm install -D typescript@~6.0.3`
Then run `npm run typecheck` and fix every error.

Read the "Behavior changes" and "Deprecations" sections of the TypeScript 6.0 release notes first. Fix the causes in `tsconfig.json` or in the code. Do not add `ignoreDeprecations`, `@ts-ignore` or `any`.

- [ ] **Step 7: Run all four checks**

Run: `npm run typecheck && npm run lint && npm test && npm run build`
Expected: all pass. `npm run lint` prints no "unsupported TypeScript version" warning.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json tsconfig.json <files the fixes touched>
git commit -m "chore: TypeScript 6.0"
```

---

### Task 2: Dev database, then the cacheComponents gate (spike)

Spec §10.1. The spike runs on a throwaway branch. Only the dev-database files and the report are kept.

**Files:**
- Create (kept): `docker-compose.yml`, `docker/postgres/init/01-test-db.sql`, `.env.example`, `docs/superpowers/spikes/2026-12-10-payload-cache-components.md`
- Modify (kept): `.gitignore`
- Spike branch only: Payload install, minimal config, `/spike` page, minimal preview route

**Interfaces:**
- Produces: `npm run db:up` (added for real in Task 4; on the spike branch use `docker compose up -d --wait`), plus `DATABASE_URL`, `DATABASE_URL_TEST`, `PAYLOAD_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `UPLOADS_DIR` in `.env`.

- [ ] **Step 1: Write the dev database files**

`docker-compose.yml`, with one service, `db`:
- image `postgres:18`;
- environment `POSTGRES_USER=revstella`, `POSTGRES_PASSWORD=revstella`, `POSTGRES_DB=revstella`;
- ports `127.0.0.1:5433:5432`;
- volumes: the named volume `db-data` at `/var/lib/postgresql` (the Postgres 18 image keeps its data under `/var/lib/postgresql/18/docker`, and refuses a volume at the old `/var/lib/postgresql/data` path), and `./docker/postgres/init` at `/docker-entrypoint-initdb.d` (read-only);
- a healthcheck of `pg_isready -U revstella -d revstella` every 2s, 30 retries.

`docker/postgres/init/01-test-db.sql`: `CREATE DATABASE revstella_test OWNER revstella;`

`.env.example`:

```
DATABASE_URL=postgres://revstella:revstella@127.0.0.1:5433/revstella
DATABASE_URL_TEST=postgres://revstella:revstella@127.0.0.1:5433/revstella_test
PAYLOAD_SECRET=generate-with-openssl-rand-hex-32
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=choose-a-long-password
UPLOADS_DIR=./media
```

`.gitignore`: add `!.env.example` after the `.env*` line (otherwise git ignores the example), plus `/media`, `/media-test` and `/.screenshots`.

Copy `.env.example` to `.env`. Put the output of `openssl rand -hex 32` in `PAYLOAD_SECRET`, and fill in real admin details.

- [ ] **Step 2: Start the database and check both databases exist**

Run: `docker compose up -d --wait && docker compose exec db psql -U revstella -lqt | cut -d'|' -f1 | grep -w revstella`
Expected: the lines `revstella` and `revstella_test`.

- [ ] **Step 3: Commit (on the work branch)**

```bash
git add docker-compose.yml docker/postgres/init/01-test-db.sql .env.example .gitignore
git commit -m "chore: Postgres 18 dev database in Docker on port 5433"
```

- [ ] **Step 4: Build the spike on a throwaway branch**

Run: `git switch -c spike/payload-cache-components`

1. Install the pinned packages from Global Constraints with `npm install -E`.
2. Get Payload's blank template at the same version. In a scratch directory outside the repo, run `git clone --depth 1 --branch v3.95.0 --filter=blob:none --sparse https://github.com/payloadcms/payload.git` and then `git sparse-checkout set templates/blank`.
3. Move the site into `src/app/(site)/`, as in Task 4 Step 2.
4. Copy the template's `src/app/(payload)` folder, apart from its GraphQL routes.
5. Write a minimal `src/payload.config.ts` with:
   - `users`, with auth;
   - `images`: upload, public read, `focalPoint: true`;
   - `spike-items`: `title`, an `image` upload, `versions.drafts`, and `admin.preview` returning `/next/preview?path=/spike`;
   - a global `spike-global`: `heading`, an `item` relationship to `spike-items`, drafts, and a preview URL;
   - `afterChange` hooks that call `revalidateTag(slug, { expire: 0 })`.
6. Add `(site)/spike/page.tsx`. Its getter is `"use cache"` with `cacheTag("spike-global")` and reads `draftMode()`. The page renders the heading, the item's title, and the item's image through `next/image`.
7. Add `(site)/next/preview/route.ts`, which checks `payload.auth({ headers })`, enables Draft Mode and redirects.

- [ ] **Step 5: Run the gate checklist in `npm run dev`**

Use the Puppeteer MCP tools, and watch both the browser console and the terminal for `Maximum update depth exceeded` (#19954) and for a blank admin (#19268). Each item must work:
1. Create the first user, log out, and log in.
2. Open a document from the `spike-items` list.
3. Edit `spike-global` and save it.
4. Upload an image.
5. Pick a relationship (an item for the global, an image for the item).
6. Use browser back from a document to the list, and from the list to the dashboard.
7. Change the global's heading, Save draft, then Preview: the draft shows. A logged-out browser context still sees the published heading at `/spike`. Publish, and a logged-out refresh shows the new heading.
8. The uploaded image renders on `/spike` through `/_next/image`.
9. `curl -s -o /dev/null -w '%{http_code}' -H 'Range: bytes=0-1' http://localhost:3000<image url>` prints `206`.

- [ ] **Step 6: Run the same checklist on a production build**

Run: `npm run build && npm start`, then repeat items 1–9.

- [ ] **Step 7: Decide, and write the report**

Write `docs/superpowers/spikes/2026-12-10-payload-cache-components.md`: the versions tested, a dev result and a prod result for each item, and any console errors, quoted.
- **All pass:** go on.
- **Fails in dev only:** find the v4 fix for #19954 in `payloadcms/payload`, apply it with `patch-package`, re-run Step 5, and record the patch file's contents in the report. Task 4 re-applies it.
- **Fails in a production build:** **stop.** Report to the user and wait. The spec's fallback is a separate admin app (spec §10.1).

- [ ] **Step 8: Keep only the report**

Commit the spike on its own branch, so switching back leaves nothing behind. Then bring over only the report:

```bash
git add src next.config.ts tsconfig.json package.json package-lock.json docs/superpowers/spikes   # plus patches/ if Step 7 made one
git commit -m "spike: Payload admin with cacheComponents (throwaway)"
git switch -                                       # back to the work branch
git checkout spike/payload-cache-components -- docs/superpowers/spikes/2026-12-10-payload-cache-components.md
git commit -m "docs: cacheComponents gate report for Payload 3.95.0"
git branch -D spike/payload-cache-components
```

Expected: `git status` is clean, and `src/app/(site)` does not exist on the work branch.

---

### Task 3: Screenshot tooling and the baseline

**Files:**
- Create: `scripts/screenshots.mjs`, `scripts/compare-screenshots.mjs`
- Modify: `package.json` (devDependencies `puppeteer@26.1.0`, `pixelmatch@8.0.0`, `pngjs@7.0.0`)

**Interfaces:**
- Produces: `node scripts/screenshots.mjs --base-url <url> --out <dir>` writes `<dir>/<page-name>@<width>.png`. `node scripts/compare-screenshots.mjs <dirA> <dirB> [--diff <dir>]` prints one line per differing page, writes diff PNGs, and exits `1` if anything differs.

- [ ] **Step 1: Write the capture script**

- **Pages, with their file names:** `home` `/`, `about` `/about`, `media` `/media`, `shop` `/shop`, `shop-book` `/shop/raising-a-balanced-child`, `shop-course` `/shop/school-of-prayer`, `events` `/events`, `programme` `/events/back-to-bethel-retreat`, `contact` `/contact`, `404` `/no-such-page`, `shop-404` `/shop/no-such-item`.
- **Widths:** 390×844 and 1440×900, both with `deviceScaleFactor: 1`.
- **For each page:**
  1. New browser context.
  2. `page.emulateMediaFeatures([{ name: "prefers-reduced-motion", value: "reduce" }])`.
  3. Inject `iframe{visibility:hidden!important} *{caret-color:transparent!important}`. The Google Map tiles change from load to load.
  4. Scroll to the bottom in steps of one viewport height, so lazy images load, then return to the top.
  5. Wait for `document.fonts.ready` and for every `img` to report `complete`.
  6. Take a `fullPage` screenshot.

- [ ] **Step 2: Write the compare script**

Use pixelmatch with `threshold: 0.1`. A page differs if its sizes differ or more than 0 pixels differ. Write each diff to `--diff` (default `.screenshots/diff`).

- [ ] **Step 3: Check that the capture is stable**

Run `npm run build && npm start`, capture to `.screenshots/a`, capture again to `.screenshots/b`, then compare the two.
Expected: exit `0`. If a page flickers between runs, fix the capture (wait longer, or hide the element in both captures), not the comparison.

- [ ] **Step 4: Capture the baseline, then commit and tag it**

Run: `node scripts/screenshots.mjs --base-url http://localhost:3000 --out .screenshots/baseline`

```bash
git add scripts/screenshots.mjs scripts/compare-screenshots.mjs package.json package-lock.json
git commit -m "test: screenshot capture and compare scripts"
git tag stage2-baseline
```

The final check (Task 16) captures the baseline again, from a worktree at this tag. The live YouTube rails then match the "after" capture.

---

### Task 4: Route groups, Payload install and the global 404

Read first: `app/api-reference/file-conventions/route-groups.md`, `app/api-reference/file-conventions/not-found.md` (the `global-not-found.js` section), and `app/api-reference/file-conventions/metadata/app-icons.md`.

**Files:**
- Move: `src/app/{layout.tsx,template.tsx,not-found.tsx,page.tsx,globals.css,about,contact,events,media,shop}` → `src/app/(site)/`. Keep `src/app/favicon.ico` where it is.
- Create:
  - `src/app/(payload)/` from the blank template at v3.95.0: `layout.tsx`, `custom.scss`, `admin/[[...segments]]/page.tsx`, `admin/[[...segments]]/not-found.tsx`, `admin/importMap.js` and `api/[...slug]/route.ts`. Leave out `api/graphql` and `api/graphql-playground`.
  - `src/app/global-not-found.tsx`, `src/app/fonts.ts`, `src/components/layout/SiteShell.tsx`, `src/components/layout/NotFoundContent.tsx`.
  - `src/payload.config.ts`, `src/cms/env.ts`, a minimal `src/cms/collections/Users.ts`, and the generated `src/payload-types.ts`.
- Modify: `next.config.ts`, `tsconfig.json`, `package.json`, `.gitignore` (already done in Task 2)

**Interfaces:**
- Produces:
  - `requiredEnv(name: string): string`, which throws `Missing environment variable NAME (see .env.example)`;
  - `uploadsDir(): string`, the absolute path of `UPLOADS_DIR`, default `./media`;
  - the `@payload-config` alias;
  - the scripts `db:up` (`docker compose up -d --wait`), `payload` (`payload`), `generate:types` (`payload generate:types`) and `generate:importmap` (`payload generate:importmap`);
  - `SiteShell({ children })`, which renders everything inside `<html>` that today's root layout renders: the fonts, SmoothScroll, AudioPlayerProvider, SkipLink, Navbar, `<main>`, Footer and DockedPlayer;
  - `NotFoundContent()`, the body of today's `not-found.tsx`.

- [ ] **Step 1: Install the pinned packages**

Run: `npm install -E payload@3.95.0 @payloadcms/next@3.95.0 @payloadcms/db-postgres@3.95.0 @payloadcms/ui@3.95.0 graphql@16.15.0 sharp@0.35.6`
Expected: no `ERESOLVE`. If npm reports a peer conflict, stop and report it. Do not use `--force` or `--legacy-peer-deps`.

If Task 2 needed a patch, also add `patch-package` (exact version), the `patches/` file, and `"postinstall": "patch-package"`.

- [ ] **Step 2: Move the site into `(site)`**

Run `git mv` for each path in **Files → Move**, then fix the relative imports (`./globals.css` in the layout stays relative).

Create:
- `src/app/fonts.ts`, which exports the four `next/font/google` fonts moved out of the layout;
- `SiteShell`;
- `NotFoundContent`.

`(site)/layout.tsx` becomes `<html className={fontVariables}><body className="min-h-svh"><SiteShell>{children}</SiteShell></body></html>`, keeping its metadata and the `getAudioMessages` read. `(site)/not-found.tsx` renders `<NotFoundContent />`.

- [ ] **Step 3: Add Payload's route group and config**

- Copy the template's `(payload)` files listed above, and leave them unchanged.
- `src/payload.config.ts`:
  - `buildConfig` with `secret: requiredEnv("PAYLOAD_SECRET")`;
  - `db: postgresAdapter({ pool: { connectionString: requiredEnv("DATABASE_URL") } })`;
  - `sharp`;
  - `graphQL: { disable: true }`;
  - `upload: { limits: { fileSize: 200 * 1024 * 1024 } }`;
  - `admin: { user: "users", importMap: { baseDir: <src dir> }, meta: { titleSuffix: " · Rev. Stella" }, timezones: { supportedTimezones: [{ label: "Lagos (WAT)", value: "Africa/Lagos" }], defaultTimezone: "Africa/Lagos" } }`;
  - `typescript: { outputFile: <src>/payload-types.ts }`;
  - `collections: [Users]`, where `Users` is `{ slug: "users", auth: true, admin: { useAsTitle: "email" }, fields: [{ name: "name", type: "text" }] }` (Task 8 completes it).
- `tsconfig.json`: `"@payload-config": ["./src/payload.config.ts"]`.
- `next.config.ts`: `export default withPayload(nextConfig)`, importing from `@payloadcms/next/withPayload`, and keep every current option. Add `experimental: { globalNotFound: true }`.

- [ ] **Step 4: Write the global 404**

`src/app/global-not-found.tsx` imports `./(site)/globals.css` and the fonts. It renders `<html className={fontVariables}><body className="min-h-svh"><SiteShell><NotFoundContent /></SiteShell></body></html>`. Its metadata is `{ title: "Page not found · Rev. Stella" }`.

- [ ] **Step 5: Generate types and the import map, then check**

Run: `npm run db:up && npm run generate:importmap && npm run generate:types && npm run typecheck && npm run lint && npm test && npm run build`
Expected: all pass.

- [ ] **Step 6: Check that the site is unchanged and the admin is up**

Run `npm start`, then:
- `curl -s -o /dev/null -w '%{http_code}' http://localhost:3000/no-such-page` prints `404`;
- `/admin` shows the "create first user" screen (the database has no users);
- capture to `.screenshots/after-routes` and compare with `.screenshots/baseline`: exit `0`.

- [ ] **Step 7: Commit**

```bash
git add src/app src/components/layout/SiteShell.tsx src/components/layout/NotFoundContent.tsx src/payload.config.ts src/payload-types.ts src/cms next.config.ts tsconfig.json package.json package-lock.json
git commit -m "feat(cms): Payload 3.95.0 at /admin, site in a (site) route group, global 404"
```

---

### Task 5: Text formats and validators

**Files:**
- Create: `src/lib/cms/text.ts`, `src/lib/cms/text.test.ts`, `src/cms/validation.ts`, `src/cms/validation.test.ts`

**Interfaces:**
- Produces (`text.ts`, all pure):
  - `parseAccentHeading(value: string): RichHeading`. Splits on `*`. Odd-numbered pieces get `accent: true`, empty pieces are dropped, and plain parts have no `accent` key.
  - `formatAccentHeading(heading: RichHeading): string`
  - `headingText(value: string): string`, the heading with the `*` removed.
  - `splitParagraphs(value: string): string[]` and `joinParagraphs(paragraphs: string[]): string`, which joins with `"\n\n"`.
  - `splitLines(value: string): string[]` and `joinLines(lines: string[]): string`, which joins with `"\n"`.
  - `slugify(text: string): string`. Strips accents (NFKD), turns `&` into `and`, removes apostrophes (`'` and `’`), turns every other run of characters outside `a-z0-9` into `-`, and trims the dashes at both ends.
  - `dateOnly(iso: string, timeZone: string): string`, the `YYYY-MM-DD` date in that time zone.
- Produces (`validation.ts`, all pure, each returning `type Verdict = true | string`):
  - `nonBlank(value)`
  - `accentHeading(value, rule?: { accents?: "any" | "at-least-one" | "exactly-one"; optional?: boolean })`
  - `exactCount(n: number): (value: unknown[] | null | undefined) => Verdict`
  - `slugFormat(value)`
  - `metaForKind(meta, kind)`
  - `storeHref(value)`, which accepts `#` (the placeholder that `buyLink` already handles) or an `http(s)` URL
  - `formatsRule(formats: Array<{ label?: string; buy?: Array<{ blockType: string; href?: string }> }> | null | undefined)`
  - `youtubeId(value)`
  - `httpsUrl(value)`
  - `featuredPublished(status: string | null | undefined)`
  - `fileSizeWithin(bytes: number, limit: number)`

- [ ] **Step 1: Write the failing tests**

```ts
// text.test.ts
it("parses accent runs", () => {
  expect(parseAccentHeading("A voice of *grace* for this generation")).toEqual([
    { text: "A voice of " }, { text: "grace", accent: true }, { text: " for this generation" },
  ]);
  expect(parseAccentHeading("*Solitude*")).toEqual([{ text: "Solitude", accent: true }]);
  expect(parseAccentHeading("How can we *help* ?")).toEqual([{ text: "How can we " }, { text: "help", accent: true }, { text: " ?" }]);
});
it("formats a heading back", () =>
  expect(formatAccentHeading([{ text: "Raising a " }, { text: "Balanced", accent: true }, { text: " Child" }])).toBe("Raising a *Balanced* Child"));
it("reads the title out of a heading", () => expect(headingText("Arise & *Shine* Conference")).toBe("Arise & Shine Conference"));
it("splits pasted paragraphs", () => {
  expect(splitParagraphs("a\n\nb")).toEqual(["a", "b"]);
  expect(splitParagraphs("a\r\n\r\nb")).toEqual(["a", "b"]);
  expect(splitParagraphs("\n\n a \n \t \n\n b \n")).toEqual(["a", "b"]);
  expect(splitParagraphs("line one\nline two")).toEqual(["line one\nline two"]);
  expect(splitParagraphs("")).toEqual([]);
  expect(joinParagraphs(["a", "b"])).toBe("a\n\nb");
});
it("splits lines", () => {
  expect(splitLines("Why We Pray\r\n\n  Praying the Word \n")).toEqual(["Why We Pray", "Praying the Word"]);
  expect(joinLines(["a", "b"])).toBe("a\nb");
});
it("slugifies titles the way the current data does", () => {
  expect(slugify("Back to Bethel Retreat")).toBe("back-to-bethel-retreat");
  expect(slugify("Arise & Shine Conference")).toBe("arise-and-shine-conference");
  expect(slugify("Back to Bethel, session 1")).toBe("back-to-bethel-session-1");
  expect(slugify("Audio + study notes")).toBe("audio-study-notes");
  expect(slugify("The Pattern of the Lord’s Prayer")).toBe("the-pattern-of-the-lords-prayer");
  expect(slugify("  Café Révival!  ")).toBe("cafe-revival");
});
it("gives the Lagos date", () => {
  expect(dateOnly("2026-12-08T12:00:00.000Z", "Africa/Lagos")).toBe("2026-12-08");
  expect(dateOnly("2026-12-08T23:30:00.000Z", "Africa/Lagos")).toBe("2026-12-09");
});
```

```ts
// validation.test.ts: `ok` means === true; `bad` means typeof === "string"
ok(accentHeading("A voice of *grace*")); bad(accentHeading("")); bad(accentHeading("   "));
bad(accentHeading("A *voice")); bad(accentHeading("A ** voice"));
bad(accentHeading("Plain", { accents: "at-least-one" }));
bad(accentHeading("*A* and *B*", { accents: "exactly-one" })); ok(accentHeading("Back to *Bethel* Retreat", { accents: "exactly-one" }));
ok(accentHeading(undefined, { optional: true })); ok(accentHeading("", { optional: true })); bad(accentHeading("*x", { optional: true }));
ok(exactCount(4)([1, 2, 3, 4])); bad(exactCount(4)([1, 2, 3])); bad(exactCount(4)(undefined));
ok(slugFormat("back-to-bethel")); bad(slugFormat("Back-to")); bad(slugFormat("a--b")); bad(slugFormat("-a")); bad(slugFormat("a_b"));
bad(metaForKind("", "course")); bad(metaForKind(undefined, "series")); ok(metaForKind(undefined, "book")); ok(metaForKind("8 weeks · Online", "course"));
ok(storeHref("#")); ok(storeHref("https://selar.com/x")); bad(storeHref("")); bad(storeHref("selar.com")); bad(storeHref("javascript:alert(1)"));
const store = { blockType: "store", href: "#" };
bad(formatsRule([])); bad(formatsRule([{ label: "Ebook", buy: [] }]));
bad(formatsRule([{ label: "Audio", buy: [store] }, { label: "audio", buy: [store] }])); // labels must differ once slugified
bad(formatsRule([{ label: "Ebook", buy: [{ blockType: "store", href: "" }] }]));
ok(formatsRule([{ label: "Paperback", buy: [store, { blockType: "whatsapp" }] }]));
ok(youtubeId("mKO4UDsEkzI")); bad(youtubeId("mKO4UDsEkz")); bad(youtubeId("https://youtu.be/mKO4UDsEkzI"));
ok(httpsUrl("https://x.com/stellaajetomobi")); bad(httpsUrl("http://x.com/a")); bad(httpsUrl("https://x.com/a b")); bad(httpsUrl("x.com"));
ok(featuredPublished("published")); bad(featuredPublished("draft")); bad(featuredPublished(undefined));
ok(fileSizeWithin(20 * 1024 * 1024, 20 * 1024 * 1024)); bad(fileSizeWithin(20 * 1024 * 1024 + 1, 20 * 1024 * 1024));
ok(nonBlank("Rev. Stella")); bad(nonBlank("  ")); bad(nonBlank(undefined));
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `npx vitest run src/lib/cms/text.test.ts src/cms/validation.test.ts`
Expected: FAIL, because the modules don't exist yet.

- [ ] **Step 3: Implement both modules**

Implement them to the interfaces above.

- [ ] **Step 4: Run the tests and see them pass**

Run the same command. Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/cms/text.ts src/lib/cms/text.test.ts src/cms/validation.ts src/cms/validation.test.ts
git commit -m "feat(cms): accent heading, paragraph and slug formats, and the dashboard's validators"
```

---

### Task 6: Interface words, seed data and data consistency

This task makes no visible change, apart from the Home book blurbs (spec §6.1).

**Files:**
- Create: `src/content/ui.ts`, `src/lib/teachings.ts`
- Move (`git mv`): `src/content/{about,collage,contact,events,home,media,pages,shop,site,teachings}.ts` → `src/cms/seed/data/`. Move `src/content/shop.test.ts` and `src/content/images.test.ts` to the same folder. Move the getter tests in `src/lib/content.test.ts` to `src/cms/seed/data/content.test.ts`, checking the data directly.
- Modify: `src/lib/content.ts`, `src/lib/media.ts`, `src/lib/next-event.ts`, `src/lib/youtube/feed.ts`, `src/lib/media.test.ts`, `src/components/sections/home/Hero.test.ts`, `src/components/sections/home/Teachings.tsx` (import only), and the six components that import `mediaContent` (import path only)

**Interfaces:**
- Produces, in `src/content/ui.ts`. These are moved word for word from today's files, not retyped:
  - `siteUi: { wordmark; timeZone; nav: MainNavItem[]; giveLabel: string }`
  - `eventsUi: { menu: EventsContent["menu"]; programmeCta: NavItem }`
  - `homeUi: { primaryCta: NavItem; secondaryCta: NavItem; meetCta: NavItem; teachingsCtas: NavItem[] }`
  - `aboutUi: { closingCta: NavItem }`
  - `shopUi: { coverAuthor: string; kinds: ShopContent["kinds"]; ui: ShopContent["ui"]; count: { one: string; other: string }; closingCta: string }`
  - `contactUi: { channels: { label: string; email: { label: string; action: string }; phone: { label: string; action: string }; whatsapp: { label: string; action: string } }; topicLinks: { email: string; whatsapp: string }; visit: { directions: string; map: string } }`
  - `socialLabels: Record<SocialPlatform, string>`
  - `mediaContent: { labels; rails; seeAll; watch; fallback: { cta }; subscribe: { cta }; audioError; artist }`
  - `CHANNEL_ID` and `channelLinks`
- Produces: seed data files that keep **today's site types** (`HomeContent`, `ShopItem[]` and so on). Wherever a type needs an interface word, the data takes it from `ui.ts` (for example `primaryCta: homeUi.primaryCta`). So the seed data is exactly what the site should show. Also produces `mediaPage` in `data/media.ts`, typed `MediaPageContent` (Task 7 adds the type; until then, declare its shape in place).
- Produces: `teachingHref(item: Pick<Teaching, "id" | "kind">): string` in `src/lib/teachings.ts`.

- [ ] **Step 1: Make the data consistent**

Change these in the moved data files:
- **Home book teachings:** blurbs become the shop's blurbs, ending in a full stop (`Faith-filled parenting in the 21st century.`, `Alone with God, in the quiet place.`, `Making ready for the season God is bringing you into.`).
- **`/images/rev/seven.jpg`:** Home's meet portrait alt becomes About's alt (`Rev. Stella smiling in a white gown with gold embellishments and a pearl necklace`). Home's text ("green dress and hat") describes a different photo.
- **Format ids become `slugify(label)`:** `course` → `online-course`; `mentorship` → `live-online`; `audio-notes` → `audio-study-notes`; The Fire on the Altar's `audio` → `audio-download`. Format ids are only used as radio values inside one item.
- **Contact topic ids become `slugify(title)`:** `invite-rev-stella`, `prayer-requests`, `books-and-bulk-orders`, `media-and-partnerships`, `anything-else`. They are only used as React keys.

- [ ] **Step 2: Write the new seed-data checks (failing at first)**

Write these in `src/cms/seed/data/consistency.test.ts`:

```ts
it("Home books and About books say what their shop item says", () => {
  for (const book of aboutContent.books.items) expect(pick(shopItem(book.id), ["title", "blurb", "year"])).toEqual(pick(book, ["title", "blurb", "year"]));
  for (const t of teachings.filter((t) => t.kind === "book")) {
    expect(pick(shopItem(t.id), ["title", "blurb"])).toEqual(pick(t, ["title", "blurb"]));
    expect(t.image).toEqual(aboutBook(t.id).image); // one mockup per book
  }
});
it("About books are oldest first", () => expect(years(aboutContent.books.items)).toEqual([2010, 2013, 2016, 2019, 2025]));
it("ids derive from labels and titles", () => {
  for (const item of shopItems) for (const f of item.formats) expect(f.id).toBe(slugify(f.label));
  for (const topic of contactContent.topics.items) expect(topic.id).toBe(slugify(topic.title));
  for (const t of teachings.filter((t) => t.kind === "video-series")) expect(t.id).toBe(slugify(t.title));
});
it("every heading and paragraph list survives the dashboard format", () => {
  for (const h of allHeadings()) expect(parseAccentHeading(formatAccentHeading(h))).toEqual(h);
  for (const p of allParagraphLists()) expect(splitParagraphs(joinParagraphs(p))).toEqual(p);
});
it("each image file has one alt text and a unique file name", () => {
  // the seed uploads each source path once; Payload would rename a clashing file name
  expect(pathsWithTwoAlts()).toEqual([]);
  expect(duplicateBasenames()).toEqual([]);
});
```

`allHeadings()` collects every `RichHeading` in the seed data. `allParagraphLists()` collects every `paragraphs` and `description` array. Write these with a walker like the one in `images.test.ts`.

- [ ] **Step 3: Move the files and write `ui.ts` until the checks pass**

Do the moves. Write `ui.ts`, and replace the interface words in the data files with references to it. Update the imports in the modules listed under **Files**: `content.ts` keeps its static bodies, now importing from `@/cms/seed/data/*`. `images.test.ts` keeps checking `public/` for now.

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.

- [ ] **Step 4: Check the screenshots**

Run `npm run build`, start the site, capture `.screenshots/after-data` and compare with the baseline.
Expected: only `home@390` and `home@1440` differ, at the three book cards' blurbs (the full stops).

- [ ] **Step 5: Commit**

```bash
git add src/content src/cms/seed/data src/lib src/components
git commit -m "refactor(content): interface words to ui.ts, content to seed data, books told once"
```

---

### Task 7: The three component changes

Read first: `app/api-reference/components/image.md` (`style` and the `fill` notes) and `app/api-reference/functions/generate-metadata.md`.

**Files:**
- Modify:
  - `src/content/types.ts`: `ImageAsset` gains optional `width`, `height` and `focal` (spec §4.4), plus a new `MediaPageContent`;
  - `src/components/ui/Photo.tsx`;
  - `src/components/sections/media/SubscribeBand.tsx`, `src/components/sections/media/Spotlight.tsx`;
  - `src/app/(site)/media/page.tsx`;
  - `src/lib/content.ts`.
- Create: `src/components/ui/Photo.test.ts`

**Interfaces:**
- Produces:
  - `type MediaPageContent = { title: string; description: string; fallbackHeading: RichHeading; subscribe: { heading: RichHeading; text: string } }`;
  - `getMediaPageContent(): Promise<MediaPageContent>`, static from the seed data until Task 12;
  - `SubscribeBand({ heading, text }: { heading: RichHeading; text: string })`;
  - `Spotlight({ slides, fallbackHeading }: { slides: Video[]; fallbackHeading: RichHeading })`.

- [ ] **Step 1: Write the failing test**

```ts
const html = (asset: ImageAsset, fit?: "cover" | "contain") => renderToStaticMarkup(createElement(Photo, { asset, sizes: "100vw", fit }));
it("moves a cover photo to its focus point", () =>
  expect(html({ src: "/a.jpg", alt: "a", focal: { x: 30, y: 70 } })).toMatch(/object-position:\s*30% 70%/));
it("leaves cut-outs anchored to the bottom", () =>
  expect(html({ src: "/a.png", alt: "a", focal: { x: 30, y: 70 } }, "contain")).not.toMatch(/object-position/));
it("adds nothing without a focus point", () => expect(html({ src: "/a.jpg", alt: "a" })).not.toMatch(/object-position/));
```

- [ ] **Step 2: Run the test and see it fail**

Run: `npx vitest run src/components/ui/Photo.test.ts`
Expected: FAIL on the first case.

- [ ] **Step 3: Implement the three changes**

- `Photo` sets `style={{ objectPosition: \`${x}% ${y}%\` }}` only when `fit === "cover"` and `focal` is set.
- The media page uses `generateMetadata` reading `getMediaPageContent()`. Its `<h1>` uses `content.title`, and it passes `fallbackHeading` to `Spotlight` and `heading`/`text` to `SubscribeBand`.
- `Spotlight` and `SubscribeBand` stop reading the moved fields from `mediaContent`.

- [ ] **Step 4: Run everything and check the screenshots**

Run `npm test && npm run typecheck && npm run lint && npm run build`, then the screenshot comparison.
Expected: the same differences as in Task 6, and no others.

- [ ] **Step 5: Commit**

```bash
git add src/content/types.ts src/components/ui/Photo.tsx src/components/ui/Photo.test.ts src/components/sections/media/SubscribeBand.tsx src/components/sections/media/Spotlight.tsx "src/app/(site)/media/page.tsx" src/lib/content.ts src/cms/seed/data/media.ts
git commit -m "feat(content): focus points on photos; editable media text arrives as props"
```

---

### Task 8: Collections, access and cache clearing

**Files:**
- Create:
  - `src/cms/access.ts`;
  - `src/cms/hooks/revalidate.ts`, `src/cms/hooks/fill-title-and-slug.ts`, `src/cms/hooks/audio-duration.ts`, `src/cms/hooks/image-usage.ts`;
  - `src/cms/fields/accentHeading.ts`, `src/cms/fields/paragraphs.ts`, `src/cms/fields/slug.ts`, `src/cms/fields/image.ts`;
  - `src/cms/components/AccentHeadingPreview.tsx`;
  - `src/cms/collections/{Images,Users,ShopItems,EventProgrammes,EventDates,VideoEdits,AudioMessages}.ts`.
- Tests: `src/cms/access.test.ts`, `src/cms/hooks/revalidate.test.ts`, `src/cms/hooks/fill-title-and-slug.test.ts`, `src/cms/hooks/audio-duration.test.ts`, `src/cms/hooks/image-usage.test.ts`. Also create the fixture `src/cms/hooks/__fixtures__/tone.m4a`, a copy of `public/audio/placeholders/walking-in-divine-purpose.m4a`, which is 73.85 s long.
- Modify: `src/payload.config.ts`, `src/payload-types.ts` (regenerated), `src/app/(payload)/admin/importMap.js` (regenerated), `package.json` (add `music-metadata@13.2.2`, exact)

**Interfaces:**
- Consumes: the validators and text helpers from Task 5, and `uploadsDir()` from Task 4.
- Produces:
  - **access:** `anyone`, `loggedIn`, `publishedOrLoggedIn` (which returns `true` or `{ _status: { equals: "published" } }`), `isAdmin`, `adminOrSelf` (which returns `true` or `{ id: { equals: user.id } }`), and `isAdminField` (a `FieldAccess`).
  - **cache clearing:** `clearTag(tag: string, context: { disableRevalidate?: boolean }): void`, `revalidateCollection(tag: string): { afterChange: CollectionAfterChangeHook[]; afterDelete: CollectionAfterDeleteHook[] }` and `revalidateGlobal(tag: string): GlobalAfterChangeHook`.
  - **title and slug:** `fillTitleAndSlug<T extends { heading?: string; title?: string; slug?: string }>(data: T): T`. It sets `title` from `headingText(heading)`, and sets `slug` to `slugify(title)` only when `slug` is empty. `fillTitleAndSlugHook` is the `beforeValidate` wrapper.
  - **audio duration:** `durationSeconds(data: Buffer, mimeType: string): Promise<number>`, rounded, using `parseBuffer` from `music-metadata`. `setDurationFromFile` is a `beforeChange` hook that sets `duration` **only when the request carries a new file** (`req.file`), so a later update without a file can set `duration` (the seed relies on this).
  - **image usage:**
    - `imageIdsIn(fields: Field[], data: unknown): Array<number | string>` walks the field config together with the data. It covers `upload` fields with `relationTo: "images"` (single and `hasMany`), `array`, `group`, `blocks` (matched by `blockType`), `tabs` (named and unnamed), `row` and `collapsible`.
    - `findImageUsage(payload: Payload, id: number | string): Promise<string[]>` returns labels such as `"Home"` or `"Shop items: Solitude"`. For each global it reads the published document and the latest draft at `depth: 0`. For each collection it reads every document (`pagination: false`, published and draft).
    - `preventDeletingUsedImage` is a `beforeDelete` hook that throws `APIError("This image is used on: …. Replace it there first.", 400)`.
  - **field builders:**
    - `accentHeadingField(name, { label, description, accents?, optional? }): TextField`, with `admin.components.afterInput: ["/cms/components/AccentHeadingPreview#AccentHeadingPreview"]`;
    - `paragraphsField(name, { label, description }): TextareaField`, with the hint "Leave a blank line between paragraphs.";
    - `linesField(name, { label, description }): TextareaField`, with the hint "One per line.";
    - `slugField(): TextField`: `unique`, `index`, `validate: slugFormat`, and the hint "Part of the page's address. Changing it changes the address.";
    - `imageField(name, { label, description, optional? }): UploadField`;
    - `imagesField(name, { label, description, count }): UploadField`, which is `hasMany` with `validate: exactCount(count)`.
  - The collection configs, with the slugs from spec §4.2.

**What each collection holds.** Fields are from spec §4.2. Every collection except Images and Users has `versions: { drafts: true, maxPerDoc: 20 }`, and its `hooks` object spreads in `...revalidateCollection(<own slug>)` alongside its other hooks.

| Collection | Settings and fields beyond spec §4.2 |
|---|---|
| Images | Upload `staticDir: <uploadsDir>/images`; `mimeTypes` `image/jpeg`, `image/png`, `image/webp`, `image/avif`; `focalPoint: true`; `imageSizes: [{ name: "thumbnail", width: 400 }]`; `adminThumbnail: "thumbnail"`. `alt` is required with `validate: nonBlank`. Access: read `anyone`, write `loggedIn`. Hooks: a `beforeValidate` that rejects `req.file` when `fileSizeWithin(size, 20 MB)` fails; `preventDeletingUsedImage`; `revalidateCollection("images")`. Group "Media" |
| Users | `auth: true`. `name` is required. `role` is a select of `admin` and `editor`, default `editor`, with `saveToJWT: true` and `access.update: isAdminField`. Access: read and update `adminOrSelf`; create and delete `isAdmin`. Group "Admin" |
| ShopItems `shop-items` | `heading` uses `accents: "at-least-one"`. `title` is read-only, from `fillTitleAndSlugHook`. `meta` is validated with `metaForKind(meta, siblingData.kind)`. `mockup` shows only for books and is required for books. `formats` is an array (`label`, `priceNgn`, `priceUsd`, `note`, and a `buy` blocks field of `store` `{label, detail, href: storeHref}`, `whatsapp` `{label, detail}` and `email` `{label, detail}`), validated with `formatsRule`. `description` is a `paragraphsField`. `details` is an array of `{label, value}`. `contents` is a `linesField`. `excerpt` uses `optional: true`. `useAsTitle: "title"`. Group "Shop" |
| EventProgrammes `event-programmes` | `heading` uses `accents: "exactly-one"`; `title` and `slug` as for shop items; `orderable: true`. Group "Events" |
| EventDates `event-dates` | `startsAt` is a date with `timezone: true` and `pickerAppearance: "dayAndTime"`; `programme` is a relationship to `event-programmes`. Group "Events" |
| VideoEdits `video-edits` | `youtubeId` is `unique` with `validate: youtubeId`. `frame` is a select of `still-1`, `still-2`, `still-3` and `custom`, with no default. `customImage` shows when `frame === "custom"` and is required then. `previewStart` has `min: 0`. `useAsTitle: "youtubeId"`. Group "Media" |
| AudioMessages `audio-messages` | Upload `staticDir: <uploadsDir>/audio`; `mimeTypes` `audio/mpeg`, `audio/mp4`, `audio/x-m4a`, `audio/aac`, `audio/wav`, `audio/x-wav` and `audio/wave`. Access: read `publishedOrLoggedIn` (spec §3.6), write `loggedIn`. `duration` is read-only, from `setDurationFromFile`. `recordedAt` is like `startsAt`. Group "Media" |

`AccentHeadingPreview` is a client component. It reads the field's current value with `useField` from `@payloadcms/ui` (check the 3.95 custom field component docs for the exact props given to `afterInput` components). It renders `parseAccentHeading(value)` in Anton capitals, with accent parts in Instrument Serif italic. It loads both fonts with `next/font/google`, the same files the site uses, and renders nothing when the value is empty.

- [ ] **Step 1: Write the failing tests**

```ts
// access.test.ts
expect(publishedOrLoggedIn(args({ user: null }))).toEqual({ _status: { equals: "published" } });
expect(publishedOrLoggedIn(args({ user: editor }))).toBe(true);
expect(adminOrSelf(args({ user: editor }))).toEqual({ id: { equals: editor.id } });
expect(adminOrSelf(args({ user: admin }))).toBe(true);
expect(isAdmin(args({ user: editor }))).toBe(false);
expect(isAdminField(args({ user: editor }))).toBe(false);

// revalidate.test.ts, with vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }))
await revalidateCollection("shop-items").afterChange[0](hookArgs({ context: {} }));
expect(revalidateTag).toHaveBeenCalledWith("shop-items", { expire: 0 });
await revalidateCollection("shop-items").afterDelete[0](hookArgs({ context: {} }));   // called again
await revalidateGlobal("home")(hookArgs({ context: {} }));          // ("home", { expire: 0 })
await revalidateCollection("images").afterChange[0](hookArgs({ context: { disableRevalidate: true } }));
// → revalidateTag not called for that call

// fill-title-and-slug.test.ts
expect(fillTitleAndSlug({ heading: "Back to *Bethel* Retreat" })).toEqual({ heading: "Back to *Bethel* Retreat", title: "Back to Bethel Retreat", slug: "back-to-bethel-retreat" });
expect(fillTitleAndSlug({ heading: "New *Name*", slug: "old-address" }).slug).toBe("old-address");

// audio-duration.test.ts
expect(await durationSeconds(readFileSync(fixture), "audio/mp4")).toBe(74);

// image-usage.test.ts: fixture fields cover upload, hasMany upload, array, group, blocks and an unnamed tab
expect(imageIdsIn(fields, {
  portrait: 1, collage: [2, 3], stats: [{ icon: 4 }], hero: { image: 5 },
  teachings: [{ blockType: "videoSeries", image: 6 }, { blockType: "book", item: 99 }], tabbed: 7, notAnImage: 8,
}).sort()).toEqual([1, 2, 3, 4, 5, 6, 7]);
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `npx vitest run src/cms`
Expected: FAIL, because the modules are missing.

- [ ] **Step 3: Implement the modules and the seven collections**

Implement them to the interfaces and the table, and register the collections in `payload.config.ts`.

- [ ] **Step 4: Regenerate, then run everything**

Run: `npm run generate:importmap && npm run generate:types && npx vitest run src/cms && npm test && npm run typecheck && npm run lint && npm run build`
Expected: all pass.

- [ ] **Step 5: Check the admin by hand**

Run `npm run dev`.
- The admin shows the collections in their groups.
- An accent heading field shows its live preview.
- A shop item with a bad heading (`A *voice`) is refused on Publish, with the plain message.

- [ ] **Step 6: Commit**

```bash
git add src/cms src/payload.config.ts src/payload-types.ts "src/app/(payload)/admin/importMap.js" package.json package-lock.json
git commit -m "feat(cms): collections, roles, validation and cache clearing"
```

---

### Task 9: Globals and the admin's look

**Files:**
- Create: `src/cms/globals/{SiteSettings,Home,WordForToday,About,Contact,EventsPage,ShopPage,MediaPage}.ts`, `src/cms/components/Logo.tsx`, `src/cms/components/Icon.tsx`, `src/cms/config.test.ts`
- Modify: `src/payload.config.ts` (globals; `admin.components.graphics.Logo` and `Icon`), `src/payload-types.ts`, `importMap.js`

**Interfaces:**
- Consumes: the field builders, validators and hooks from Task 8.
- Tile counts, checked while writing this plan as spec §4.5 asks: `TILES` in `Social.tsx` has 6 entries and `DESKTOP_TILES` in `AboutHero.tsx` has 8. Those are the `exactCount` values below.
- Produces: eight `GlobalConfig`s, with the slugs and fields of spec §4.1. Each has `versions: { drafts: true, max: 20 }` (globals use `max`, collections `maxPerDoc`), `hooks.afterChange: [revalidateGlobal(<slug>)]`, and its sidebar group from spec §5. Field names Task 10 relies on:
  - `site-settings`:
    - `fullName { title, first, last }`, `description`, `phone`, `email`;
    - `office { name, address (linesField), mapQuery, placeId }`;
    - `giveHref`, `scripture { text, reference }`, `footerLine`;
    - `socials` (array `{ platform (select of the five), handle, url (validate httpsUrl) }`).
  - `home`:
    - `hero { label, tagline, portrait }`;
    - `meet { sideLabel, label, heading, paragraphs, stats (array {value, suffix, label}, validate exactCount(4)), portrait }`;
    - `teachings { label, heading, intro, entries (blocks: book { item → shop-items, filterOptions kind = book }, videoSeries { title, blurb, image }) }`;
    - `mission { words (linesField), quote }`;
    - `newsletter { heading, text }`;
    - `social { label, heading, text, collage (imagesField count 6) }`.
  - `word-for-today`: `title`, `date` (date, `pickerAppearance: "dayOnly"`), `excerpt`, `image`, `href`.
  - `about`:
    - `hero { portrait, collage (count 8), line }`;
    - `story { sideLabel, heading, paragraphs, portrait }`;
    - `quote`;
    - `journey { label, heading, milestones (array {year, title, description}) }`;
    - `books { label, heading }`;
    - `closing { heading }`.
  - `contact`:
    - `hero { label, title, intro }`;
    - `defaults { emailSubject, whatsappMessage }`;
    - `topics { label, heading, intro, items (array {title, blurb, subject, message, linkLabel, linkHref}) }`;
    - `visit { label, heading, intro }`;
    - `follow { label, heading, intro }`.
  - `events-page`: `title`, `intro`, `images` (upload, `hasMany`, `minRows: 1`), `comingSoon`, `programmeComingSoon`.
  - `shop-page`:
    - `title`, `description`;
    - `featured { item → shop-items (validate: look up the item and call featuredPublished(item._status)), label }`;
    - `books { label, heading }`;
    - `resources { heading, courses, series }`;
    - `closing { heading, text, subject }`;
    - `notice`.
  - `media-page`: `title`, `description`, `fallbackHeading`, `subscribe { heading, text }`.

- [ ] **Step 1: Write the failing config test**

```ts
const contentCollections = [ShopItems, EventProgrammes, EventDates, VideoEdits, AudioMessages];
it("every content collection and global keeps 20 drafted versions", () => {
  for (const c of contentCollections) expect(c.versions).toMatchObject({ drafts: true, maxPerDoc: 20 });
  for (const g of globals) expect(g.versions).toMatchObject({ drafts: true, max: 20 });
});
it("every collection and global clears its own tag", async () => { /* call each hook with next/cache mocked; expect revalidateTag(slug, { expire: 0 }) */ });
it("the sidebar groups follow the spec", () => expect(groupsBySlug()).toEqual({
  home: "Pages", about: "Pages", contact: "Pages", "events-page": "Pages", "shop-page": "Pages", "media-page": "Pages",
  "site-settings": "Site", "word-for-today": "Site", "shop-items": "Shop", "event-programmes": "Events", "event-dates": "Events",
  images: "Media", "video-edits": "Media", "audio-messages": "Media", users: "Admin",
}));
it("every field has a hint", () => expect(fieldsWithoutDescription()).toEqual([])); // skips the title, slug and upload-internal fields
```

- [ ] **Step 2: Run the test and see it fail**

Run: `npx vitest run src/cms/config.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement the globals, Logo and Icon**

`Logo` is the REV. *Stella* wordmark, reusing `src/components/ui/Wordmark.tsx` if it renders without site context. `Icon` is the same wordmark at icon size.

- [ ] **Step 4: Regenerate and run everything**

Run: `npm run generate:importmap && npm run generate:types && npm test && npm run typecheck && npm run lint && npm run build`
Expected: all pass. In `npm run dev`, the login screen and the corner show the wordmark, and the sidebar matches spec §5.

- [ ] **Step 5: Commit**

```bash
git add src/cms src/payload.config.ts src/payload-types.ts "src/app/(payload)/admin/importMap.js"
git commit -m "feat(cms): the eight page and site globals, sidebar groups and wordmark"
```

---

### Task 10: Mapping and queries

**Files:**
- Create: `src/lib/cms/client.ts`, `src/lib/cms/map.ts`, `src/lib/cms/map.test.ts`, `src/lib/cms/__fixtures__/docs.ts`, `src/lib/cms/queries.ts`

**Interfaces:**
- Consumes: `import type * as P from "@/payload-types"` (the namespace avoids name clashes such as `WordForToday`), `ui.ts`, and `text.ts`.
- Produces:
  - `getCms(): Promise<Payload>` (`client.ts`) imports `payload` and `@payload-config` **lazily** inside the function, so modules that import it (such as `media.ts`, which `media.test.ts` imports) don't load Payload in unit tests.
  - `isVisible(doc: { _status?: string | null } | number | string | null | undefined, draft: boolean): doc is object`. It is true only for a populated document that is published, or any populated document in Draft Mode.
  - `toImage(doc: P.Image | number | null | undefined, where: string): ImageAsset` returns `{ src: doc.url, alt, width, height, focal: { x: focalX, y: focalY } }`. When the image is not populated, it throws `Missing image at ${where}`.
  - `toSiteSettings(doc: P.SiteSetting): SiteSettings`, with `give: { label: siteUi.giveLabel, href: doc.giveHref }`.
  - `toSocialLinks(doc: P.SiteSetting): SocialLink[]`, with `label` taken from `socialLabels`.
  - `toHome(doc: P.Home): HomeContent`.
  - `toTeachings(doc: P.Home, draft: boolean): Teaching[]`:
    - a `book` entry becomes `{ id: item.slug, kind: "book", title: item.title, blurb: item.blurb, image: toImage(item.mockup) }`, and is dropped when `!isVisible(item, draft)`;
    - a `videoSeries` entry becomes `{ id: slugify(title), kind: "video-series", title, blurb, image }`.
  - `toWordForToday(doc: P.WordForToday): WordForToday`, with `date: dateOnly(doc.date, siteUi.timeZone)`.
  - `toAbout(doc: P.About, books: P.ShopItem[]): AboutContent`. Books are the given shop items, sorted by `year` ascending, as `{ id: slug, title, year, blurb, image: mockup }`. Milestones are sorted by `year` ascending.
  - `toContact(doc: P.Contact): ContactContent`. A topic `link` is present only when `linkLabel` and `linkHref` are both set.
  - `toEventsContent(doc: P.EventsPage): EventsContent` and `toPageIntro(doc: P.EventsPage): PageIntro`.
  - `toEventProgramme(doc: P.EventProgramme): EventProgramme`.
  - `toEventItem(doc: P.EventDate, draft: boolean): EventItem`, with `id: String(doc.id)`, `startsAt: doc.startsAt`, and `programme` set to the slug only when the programme `isVisible`.
  - `toShopContent(doc: P.ShopPage, draft: boolean): ShopContent`. `featured.slug` is `""` when the item is missing or not visible, so the page falls back to `books[0]`, as it already does.
  - `toShopItem(doc: P.ShopItem): ShopItem`: `formats[].id = slugify(label)`, `price: { ngn: priceNgn, usd: priceUsd }`, and `buy` from the blocks; `meta`, `image`, `contents` and `excerpt` are left out when empty.
  - `toMediaPage(doc: P.MediaPage): MediaPageContent`.
  - `toVideoOverrides(docs: P.VideoEdit[]): Record<string, VideoOverride>`. `still-N` maps to `N`, and `custom` to `toImage(customImage)`. Only fields the editor set are included, and `hidden: true` only when ticked.
  - `toAudioMessage(doc: P.AudioMessage): AudioMessage`: `id: String(doc.id)` (stable when the title changes), `src: doc.url`, and `placeholder: true` only when ticked.
  - `queries.ts` has one `query*` function per getter, each `(payload: Payload, draft: boolean, ...args)`:
    - `querySiteSettings`, `querySocialLinks`, `queryHome`, `queryTeachings`, `queryWordForToday`, `queryAbout`, `queryContact`;
    - `queryEventsContent`, `queryPageIntro(payload, draft, page: PlaceholderPage)`, `queryEventProgrammes`, `queryEventProgramme(payload, draft, slug)`, `queryEventDates`;
    - `queryShopContent`, `queryShopItems`, `queryShopItem(payload, draft, slug)`;
    - `queryMediaPage`, `queryVideoOverrides`, `queryAudioMessages`.

    Globals are read with `findGlobal({ slug, draft, depth: 2 })`. Collections are read with `find({ collection, draft, depth: 2, pagination: false, where })`, where `where` adds `{ _status: { equals: "published" } }` unless `draft` is set. Sorts: shop items by `id` (creation order, as today's arrays); programmes by `_order`; event dates by `startsAt`; audio messages by `-recordedAt`. `queryEventProgramme` and `queryShopItem` return `undefined` for an unknown slug.

- [ ] **Step 1: Write the failing mapping tests**

Use small typed fixtures in `__fixtures__/docs.ts`.

```ts
it("maps an image with its focus point", () =>
  expect(toImage(img(1, "six.jpg", { focalX: 30, focalY: 70 }), "x")).toEqual({ src: "/api/images/file/six.jpg", alt: "alt six.jpg", width: 800, height: 1000, focal: { x: 30, y: 70 } }));
it("names a missing image", () => expect(() => toImage(null, "home.hero.portrait")).toThrow("Missing image at home.hero.portrait"));
it("builds Home's book cards from shop items", () =>
  expect(toTeachings(homeWith([book(solitude)]), false)[0]).toEqual({ id: "solitude", kind: "book", title: "Solitude", blurb: "Alone with God, in the quiet place.", image: toImage(solitude.mockup, "") }));
it("drops a book that is deleted or not yet published, but previews it", () => {
  expect(toTeachings(homeWith([book(null)]), false)).toEqual([]);
  expect(toTeachings(homeWith([book(draftOnly(solitude))]), false)).toEqual([]);
  expect(toTeachings(homeWith([book(draftOnly(solitude))]), true)).toHaveLength(1);
});
it("gives video series a slug id", () => expect(toTeachings(homeWith([series("Rooted in Grace")]), false)[0].id).toBe("rooted-in-grace"));
it("falls back when the featured item is gone", () => expect(toShopContent(shopPageWith(null), false).featured.slug).toBe(""));
it("links an event to /events when its programme is gone", () => expect(toEventItem(eventWith(null), false).programme).toBeUndefined());
it("sorts About's books and milestones oldest first", () => { /* books given as 2025, 2010 → years [2010, 2025]; milestones likewise */ });
it("merges the interface words", () => expect(toHome(home).hero.primaryCta).toEqual(homeUi.primaryCta));
it("maps video edits", () => expect(toVideoOverrides([edit({ youtubeId: "mKO4UDsEkzI", frame: "still-3", previewStart: 120 }), edit({ youtubeId: "vT_wwz7_2Tg" })]))
  .toEqual({ mKO4UDsEkzI: { frame: 3, previewStart: 120 }, vT_wwz7_2Tg: {} }));
it("maps audio with a stable id", () => expect(toAudioMessage(audio({ id: 7, placeholder: false }))).toMatchObject({ id: "7", src: "/api/audio-messages/file/a.m4a" }));
it("leaves out placeholder when unticked", () => expect(toAudioMessage(audio({ id: 7, placeholder: false }))).not.toHaveProperty("placeholder"));
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `npx vitest run src/lib/cms/map.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement the three modules**

Implement `client.ts`, `map.ts` and `queries.ts`.

- [ ] **Step 4: Run the tests and see them pass, then run everything**

Run: `npx vitest run src/lib/cms && npm test && npm run typecheck && npm run lint`
Expected: PASS. `queries.ts` is exercised against a real database in Task 11.

- [ ] **Step 5: Commit**

```bash
git add src/lib/cms
git commit -m "feat(cms): map Payload documents back to the site's types"
```

---

### Task 11: The seed and the round-trip test

**Files:**
- Create: `src/cms/seed/seed.ts`, `src/cms/seed/index.ts`, `vitest.integration.config.mts`, `src/test/payload.ts`, `src/test/normalize.ts`, `src/cms/seed/seed.int.test.ts`
- Modify: `vitest.config.mts` (exclude `**/*.int.test.ts` and `**/*.e2e.test.ts`), `package.json` (scripts)

**Interfaces:**
- Consumes: the seed data (Task 6), `formatAccentHeading`, `joinParagraphs` and `joinLines` (Task 5), and `queries.ts` (Task 10).
- Produces:
  - `seed(payload: Payload, opts: { reset: boolean; assetsDir: string; admin: { email: string; password: string } }): Promise<void>`. It throws `SeedRefusedError` when the database already has users or shop items and `reset` is false. `assetsDir` is `public` until Task 12.
  - `src/cms/seed/index.ts` reads `ADMIN_EMAIL`, `ADMIN_PASSWORD` and `--reset` from `process.argv`, then calls `seed`.
  - `getTestPayload(): Promise<Payload>` (`src/test/payload.ts`) throws unless `DATABASE_URL` ends in `/revstella_test`.
  - `normalize<T>(value: T): T` (`src/test/normalize.ts`) deep-replaces every `ImageAsset` with `{ src: basename(src), alt }`, and every audio `src` with its basename.
  - The scripts `"seed": "payload run src/cms/seed/index.ts"` and `"test:integration": "vitest run --config vitest.integration.config.mts"`.
  - `vitest.integration.config.mts` includes `src/**/*.int.test.ts`, sets `fileParallelism: false`, `testTimeout: 60_000` and `hookTimeout: 180_000`, and sets `test.env` from `loadEnv("test", cwd, "")`: `DATABASE_URL = DATABASE_URL_TEST` and `UPLOADS_DIR = ./media-test`.

**What `seed` does, in order:**
1. With `reset`, delete every document in every collection (Images last, users included). Without it, refuse as above.
2. Upload each image once, keyed by source path: `payload.create({ collection: "images", data: { alt }, filePath: join(assetsDir, src) })`.
3. Create the shop items, then the programmes in menu order, then the event dates (linking programmes by slug), then the video edits (there are none today), then the audio messages.
4. Audio messages: create each one with its file, then `payload.update` it **without** a file, setting the data's `duration`. The placeholder files are 74 s long, but the cards show 42–64 minutes.
5. Write every global, converting headings with `formatAccentHeading`, paragraph lists with `joinParagraphs`, and line lists with `joinLines`. Word for Today's date `YYYY-MM-DD` becomes `${date}T12:00:00.000Z`.
6. Create the admin user with `role: "admin"`.

Every write passes `context: { disableRevalidate: true }`. Every content document and global is written with `_status: "published"`.

- [ ] **Step 1: Write the failing round-trip test**

```ts
beforeAll(async () => { payload = await getTestPayload(); await seed(payload, { reset: true, assetsDir: "public", admin }); });
it("reads back exactly what was seeded", async () => {
  expect(normalize(await querySiteSettings(payload, false))).toEqual(normalize(siteSettings));
  expect(normalize(await querySocialLinks(payload, false))).toEqual(socialLinks);
  expect(normalize(await queryHome(payload, false))).toEqual(normalize(homeContent));
  expect(normalize(await queryTeachings(payload, false))).toEqual(normalize(teachings));
  expect(normalize(await queryWordForToday(payload, false))).toEqual(normalize(wordForToday));
  expect(normalize(await queryAbout(payload, false))).toEqual(normalize(aboutContent));
  expect(await queryContact(payload, false)).toEqual(contactContent);
  expect(await queryEventsContent(payload, false)).toEqual(eventsContent);
  expect(normalize(await queryPageIntro(payload, false, "events"))).toEqual(normalize(pageIntros.events));
  expect(normalize(await queryEventProgrammes(payload, false))).toEqual(normalize(eventProgrammes));
  expect(normalize(await queryShopContent(payload, false))).toEqual(normalize(shopContent));
  expect(normalize(await queryShopItems(payload, false))).toEqual(normalize(shopItems));
  expect(await queryMediaPage(payload, false)).toEqual(mediaPage);
  expect(await queryVideoOverrides(payload, false)).toEqual(videoOverrides);
});
it("keeps event times and audio details", async () => {
  const dates = await queryEventDates(payload, false);
  expect(dates.map((d) => [d.title, Date.parse(d.startsAt), d.location, d.programme])).toEqual(events.map((e) => [e.title, Date.parse(e.startsAt), e.location, e.programme]));
  const audio = await queryAudioMessages(payload, false);
  expect(audio.map(({ id, src, recordedAt, ...rest }) => ({ ...rest, at: Date.parse(recordedAt), file: basename(src) })))
    .toEqual(audioMessages.map(({ id, src, recordedAt, ...rest }) => ({ ...rest, at: Date.parse(recordedAt), file: basename(src) })));
});
it("uploads files under their original names", async () => { /* each uploaded image's filename equals basename(source path) */ });
it("refuses to run over existing content without --reset", async () =>
  expect(seed(payload, { reset: false, assetsDir: "public", admin })).rejects.toBeInstanceOf(SeedRefusedError));
it("creates one admin, and reseeding does not duplicate anything", async () => {
  await seed(payload, { reset: true, assetsDir: "public", admin });
  expect((await payload.find({ collection: "users" })).docs.map((u) => u.role)).toEqual(["admin"]);
  expect((await payload.count({ collection: "shop-items" })).totalDocs).toBe(shopItems.length);
});
```

- [ ] **Step 2: Run the test and see it fail**

Run: `npm run db:up && npm run test:integration`
Expected: FAIL, because `seed` does not exist yet.

- [ ] **Step 3: Implement the seed**

Implement `seed.ts` and `index.ts`, and add the scripts.

- [ ] **Step 4: Run the tests and see them pass**

Run: `npm run test:integration && npm test`
Expected: PASS. `npm test` does not pick up `*.int.test.ts`.

- [ ] **Step 5: Seed the dev database and check the refusal**

Run: `npm run seed -- --reset && npm run seed`
Expected: the first run succeeds. The second exits with the refusal message and changes nothing.

- [ ] **Step 6: Commit**

```bash
git add src/cms/seed/seed.ts src/cms/seed/index.ts src/test vitest.integration.config.mts vitest.config.mts package.json
git commit -m "feat(cms): seed the database from today's content, with a round-trip test"
```

---

### Task 12: Switch the site to Payload

Read first: `app/api-reference/directives/use-cache.md` (including its Draft Mode section), `app/api-reference/functions/cacheLife.md`, `app/api-reference/functions/cacheTag.md`, `app/api-reference/functions/draft-mode.md`, `app/api-reference/functions/generate-static-params.md` ("With Cache Components"), and `app/guides/self-hosting.md`.

**Files:**
- Create: `src/lib/static-params.ts`, `src/lib/static-params.test.ts`, `src/lib/cms/queries.int.test.ts`, `src/cms/hooks/image-usage.int.test.ts`
- Modify:
  - `src/lib/content.ts`, `src/lib/next-event.ts`, `src/lib/media.ts`;
  - `src/app/(site)/shop/[slug]/page.tsx` and `src/app/(site)/events/[slug]/page.tsx` (`generateStaticParams` only);
  - `src/cms/seed/index.ts` (default `assetsDir: "src/cms/seed/assets"`);
  - `src/cms/seed/data/images.test.ts` (check `src/cms/seed/assets`), `src/cms/seed/seed.int.test.ts` (assets dir).
- Move: every image and audio file the seed data uses, from `public/` to `src/cms/seed/assets/<same path>`, keeping `public/images/placeholders/CREDITS.md` with the placeholders.

**Interfaces:**
- Consumes: `getCms()` and the `query*` functions (Task 10).
- Produces:
  - **Cached getters.** Every getter in `content.ts` keeps its name and return type. Each body is `"use cache"; cacheLife("max"); cacheTag(...tags); return queryX(await getCms(), (await draftMode()).isEnabled, ...args)`, with the tags from spec §3.3. Two getters are added: `getMediaPageContent` (tag `media-page`); `getVideoOverrides` (tags `video-edits`, `images`).
  - **`getAudioMessages`.** Moves into `content.ts` with the tag `audio-messages`. Spec §3.3 leaves it out, but the root layout reads it on every page. `media.ts` re-exports it, so the layout's import is unchanged.
  - **`getMediaLibrary`.** Composes `getChannelFeed`, `getVideoOverrides` and `getAudioMessages` with `buildLibrary`, unchanged.
  - **`getNextEvent`.** Keeps `cacheLife("hours")`, adds `cacheTag("event-dates", "images")`, and runs `selectNextEvent(await queryEventDates(...), new Date())`.
  - **`slugParams(slugs: string[]): { slug: string }[]`.** Returns `[{ slug: "__none__" }]` for an empty list (Review Focus 3); the pages already `notFound()` an unknown slug.

- [ ] **Step 1: Write the failing tests**

```ts
// static-params.test.ts
expect(slugParams(["a", "b"])).toEqual([{ slug: "a" }, { slug: "b" }]);
expect(slugParams([])).toEqual([{ slug: "__none__" }]);

// queries.int.test.ts (Review Focus 1). After seeding, create draft-only documents with
// `draft: true` and no _status: published: a shop item "hidden-book", a programme,
// an event date, an audio message, and a video edit hiding a real video.
it("never-published documents stay hidden from visitors", async () => {
  expect((await queryShopItems(payload, false)).map((i) => i.slug)).not.toContain("hidden-book");
  expect(await queryShopItem(payload, false, "hidden-book")).toBeUndefined();
  expect(await queryEventProgramme(payload, false, "hidden-programme")).toBeUndefined();
  expect((await queryEventDates(payload, false)).map((e) => e.title)).not.toContain("Hidden date");
  expect((await queryAudioMessages(payload, false)).map((a) => a.title)).not.toContain("Hidden message");
  expect(await queryVideoOverrides(payload, false)).not.toHaveProperty("mKO4UDsEkzI");
});
it("Draft Mode shows them", async () => expect(await queryShopItem(payload, true, "hidden-book")).toBeDefined());
it("a published Home that points at a draft-only book leaves that card out", async () => { /* add a book entry → hidden-book; publish Home; queryTeachings(false) excludes it, (true) includes it */ });

// image-usage.int.test.ts (Review Focus 4)
it("refuses to delete an image still in use, naming where", async () =>
  expect(payload.delete({ collection: "images", id: heroPortraitId, context })).rejects.toThrow(/Home/));
it("deletes an unused image", async () => { /* upload a new image, delete it → resolves */ });
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `npx vitest run src/lib/static-params.test.ts && npm run test:integration`
Expected: FAIL for `slugParams`. The never-published and image-usage cases also fail if Task 10's `where` or Task 8's hook is wrong.

- [ ] **Step 3: Switch over**

1. Implement the getters, `slugParams` and the page `generateStaticParams` change.
2. Move the assets: `git mv` each path that `images.test.ts` collects, plus each audio `src`.
3. Update the asset paths in the seed and the tests.
4. Leave unused files in `public/`, and list them in the task report for the user.

- [ ] **Step 4: Reseed and run everything**

Run: `npm run seed -- --reset && npm test && npm run test:integration && npm run typecheck && npm run lint && npm run build`
Expected: all pass. The build prerenders from the dev database.

- [ ] **Step 5: Check the screenshots**

Run `npm start`, capture `.screenshots/after-switch` and compare with the baseline.
Expected: the same Home blurb differences as in Task 6, and nothing else.

- [ ] **Step 6: Check that a save shows on the next load**

In `npm start`, edit the Word for Today title in `/admin` and Publish. Reload `/`: the new title shows. Then publish the original title again.

- [ ] **Step 7: Commit**

```bash
git add src/lib src/app src/cms/seed public
git commit -m "feat(content): pages read Payload through cached, tagged getters"
```

---

### Task 13: Preview and drafts

Read first: `app/guides/draft-mode.md`, `app/api-reference/file-conventions/route.md`, `app/api-reference/functions/redirect.md` and `app/guides/redirecting.md`.

**Files:**
- Create: `src/lib/cms/preview.ts`, `src/lib/cms/preview.test.ts`, `src/app/(site)/next/preview/route.ts`, `src/app/(site)/next/exit-preview/route.ts`, `src/components/layout/PreviewBanner.tsx`
- Modify: `src/app/(site)/layout.tsx` (the banner, inside `<Suspense fallback={null}>`), every collection and global except Images and Users (`admin.preview`), `src/content/ui.ts` (`previewUi`)

**Interfaces:**
- Produces:
  - `safeRedirectPath(path: string | null, requestUrl: string): string | null` resolves `new URL(path, requestUrl)` and returns `pathname + search + hash` only when the origin is the request's own (spec §3.4).
  - `previewUrl(path: string): string` returns `/next/preview?path=${encodeURIComponent(path)}`.
  - `previewPathFor(slug: string, doc?: { slug?: string | null }): string`:
    - `/` for `home`, `site-settings`, `word-for-today` and `event-dates`;
    - `/about`, `/contact`, `/events`, `/shop` and `/media` for their pages;
    - `/media` for `video-edits` and `audio-messages`;
    - `/shop/${doc.slug}` and `/events/${doc.slug}` for items and programmes.
  - `previewUi = { label: "Previewing drafts", exit: "Exit" }`.
  - **`GET /next/preview?path=`:**
    - `401` unless `(await getCms()).auth({ headers: request.headers })` returns a user;
    - `400` unless `safeRedirectPath` accepts the path;
    - otherwise it enables Draft Mode and redirects.
  - **`POST /next/exit-preview`:** disables Draft Mode, then redirects with `303` to the same-origin Referer path, or to `/`.
  - **`PreviewBanner()`:** an async server component that returns `null` unless `(await draftMode()).isEnabled`, and otherwise renders a fixed `role="status"` pill with the label and a `<form method="post" action="/next/exit-preview">` button.

- [ ] **Step 1: Write the failing tests**

```ts
const req = "http://localhost:3000/next/preview";
expect(safeRedirectPath("/shop/solitude", req)).toBe("/shop/solitude");
expect(safeRedirectPath("/shop?x=1#top", req)).toBe("/shop?x=1#top");
for (const bad of ["//evil.com", "/\\evil.com", "https://evil.com/x", "javascript:alert(1)", "", null]) expect(safeRedirectPath(bad, req)).toBeNull();
expect(previewPathFor("shop-items", { slug: "solitude" })).toBe("/shop/solitude");
expect(previewPathFor("event-programmes", { slug: "a-night-of-worship" })).toBe("/events/a-night-of-worship");
expect(previewPathFor("events-page")).toBe("/events");
expect(previewUrl("/shop/solitude")).toBe("/next/preview?path=%2Fshop%2Fsolitude");
```

- [ ] **Step 2: Run the tests and see them fail**

Run: `npx vitest run src/lib/cms/preview.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement the routes, banner and preview links**

Add `admin.preview: (doc) => previewUrl(previewPathFor(<slug>, doc))` to each config. The getters already pass `draftMode()` to the queries (Task 12).

- [ ] **Step 4: Run everything**

Run: `npx vitest run src/lib/cms/preview.test.ts && npm test && npm run typecheck && npm run lint && npm run build`
Expected: PASS. The banner's Suspense keeps the pages prerendered: no "blocking route" error in the build.

- [ ] **Step 5: Commit**

```bash
git add src/lib/cms/preview.ts src/lib/cms/preview.test.ts "src/app/(site)" src/components/layout/PreviewBanner.tsx src/cms src/content/ui.ts
git commit -m "feat(cms): Save draft, Preview and Publish, with a Draft Mode banner"
```

---

### Task 14: Audio file checks

Spec §3.6 and §11.

**Files:**
- Create: `vitest.e2e.config.mts`, `src/e2e/helpers.ts`, `src/e2e/audio.e2e.test.ts`
- Modify: `package.json` (`"test:e2e": "vitest run --config vitest.e2e.config.mts"`)

**Interfaces:**
- Produces:
  - `vitest.e2e.config.mts`: includes `src/e2e/**/*.e2e.test.ts`, sets `fileParallelism: false` and `testTimeout: 60_000`, and loads `.env` with `loadEnv`.
  - `baseUrl` (from `E2E_BASE_URL`, default `http://localhost:3100`).
  - `apiLogin(): Promise<string>`, which POSTs `ADMIN_EMAIL` and `ADMIN_PASSWORD` to `/api/users/login` and returns the token.
  - `uploadAudio(token, file: string, name: string, data: object): Promise<P.AudioMessage>`, a multipart POST to `/api/audio-messages`.
  - `openBrowser()`, which launches Puppeteer.

- [ ] **Step 1: Write the tests**

Run them against a server started as in "Running against the test database".

```ts
const bytes = readFileSync("src/cms/hooks/__fixtures__/tone.m4a"); const size = bytes.length;
// beforeAll: upload tone.m4a as "Sunday service – part 1.m4a", published, and once more as a draft-only message
it("answers a Range request with 206 and the right bytes", async () => {
  const res = await fetch(baseUrl + published.url, { headers: { Range: "bytes=0-1" } });
  expect(res.status).toBe(206);
  expect(res.headers.get("content-range")).toBe(`bytes 0-1/${size}`);
  expect(Buffer.from(await res.arrayBuffer())).toEqual(bytes.subarray(0, 2));
});
it("answers open-ended and suffix ranges", async () => {
  expect((await range(published.url, "bytes=1000-")).byteLength).toBe(size - 1000);
  expect(Buffer.from(await range(published.url, "bytes=-500"))).toEqual(bytes.subarray(size - 500));
});
it("answers an unsatisfiable range with 416", async () => expect((await rangeRes(published.url, `bytes=${size}-`)).status).toBe(416));
it("serves a file whose name has spaces and a dash", () => expect(published.filename).toMatch(/Sunday/)); // and the 206 test above ran on its url
it("does not serve an unpublished message's file to visitors", async () => {
  expect((await fetch(baseUrl + draft.url)).status).not.toBe(200);
  expect((await fetch(baseUrl + draft.url, { headers: { Authorization: `JWT ${token}` } })).status).toBe(200);
});
```

- [ ] **Step 2: Run the tests**

Run: `E2E_BASE_URL=http://localhost:3100 npm run test:e2e -- src/e2e/audio.e2e.test.ts`
Expected: PASS. This checks Payload's built-in behaviour. If a case fails, stop and report it: the spec chose Payload's route on the strength of these answers.

- [ ] **Step 3: Check with curl, as spec §10.3 asks**

Run: `curl -s -D - -o /dev/null -H "Range: bytes=0-1" http://localhost:3100<a seeded audio url> | head -1`
Expected: `HTTP/1.1 206 Partial Content`.

- [ ] **Step 4: Commit**

```bash
git add vitest.e2e.config.mts src/e2e/helpers.ts src/e2e/audio.e2e.test.ts package.json
git commit -m "test(cms): audio files seek with Range requests; unpublished files stay private"
```

---

### Task 15: Admin flows

**Files:**
- Create: `src/e2e/admin-flows.e2e.test.ts`

**Interfaces:**
- Consumes: `baseUrl`, `apiLogin` and `openBrowser` (Task 14). The flows run against the same test-database server.

- [ ] **Step 1: Write the flows**

Each flow restores what it changed in `afterAll`.

```ts
it("Save draft → Preview shows the draft; visitors see the published heading; Publish makes it live", async () => {
  // editor context: log in, open Home, set Meet heading to `A voice of *mercy* ${stamp}`, Save draft, click Preview
  expect(await textOf(editorPage, "#main h2")).toContain(`mercy ${stamp}`.toUpperCase());       // AccentHeading uppercases
  expect(await textOf(visitorPage(baseUrl + "/"), "#main")).not.toContain(stamp);          // separate logged-out context
  // Publish
  await visitorPage.reload(); expect(await textOf(visitorPage, "#main")).toContain(stamp);
});
it("blocks an image without alt text", async () => { /* upload with alt empty → field error shown; images count unchanged */ });
it("blocks a shop item with no format", async () => { /* new item, heading `New *Thing*`, kind course, meta set, no formats → Publish shows the formats error */ });
it("a shop item published after the build opens at its address", async () => {
  // create and publish "Test *Item* <stamp>" with one format through the admin
  expect((await fetch(`${baseUrl}/shop/test-item-${stamp}`)).status).toBe(200);
  expect(await (await fetch(`${baseUrl}/shop`)).text()).toContain(`Test Item ${stamp}`);
});
it("Preview refuses another site and logged-out visitors", async () => {
  expect((await fetch(`${baseUrl}/next/preview?path=${encodeURIComponent("/\\evil.com")}`, auth)).status).toBe(400);
  expect((await fetch(`${baseUrl}/next/preview?path=/`, { redirect: "manual" })).status).toBe(401);
});
it("an editor cannot make themselves an admin or see other users", async () => { /* create editor via admin token; as editor PATCH own role → role still editor; GET /api/users → only self */ });
```

- [ ] **Step 2: Run the flows**

Run: `E2E_BASE_URL=http://localhost:3100 npm run test:e2e`
Expected: PASS. A failure here is a product bug: fix it in the task that owns the code, not in the test.

- [ ] **Step 3: Commit**

```bash
git add src/e2e/admin-flows.e2e.test.ts
git commit -m "test(cms): editing, preview, publishing and validation flows in the dashboard"
```

---

### Task 16: Migration, docs and final verification

Read first: `app/guides/self-hosting.md`.

**Files:**
- Create: `src/migrations/*` (generated)
- Modify: `README.md` (a "Content dashboard" section)

- [ ] **Step 1: Create the initial migration and check it on a fresh database**

Run: `npm run payload migrate:create initial`
This writes into `src/migrations/` and does not touch the dev database, which stays on automatic schema updates (spec §8).

Then:

```bash
docker compose exec db createdb -U revstella revstella_migrate_check
DATABASE_URL=postgres://revstella:revstella@127.0.0.1:5433/revstella_migrate_check npm run payload migrate
docker compose exec db dropdb -U revstella revstella_migrate_check
```

Expected: `migrate` reports the `initial` migration as applied, with no errors.

- [ ] **Step 2: Write the README section**

Cover spec §8's daily routine (`npm run db:up`, `npm run dev`, `/admin`), the first-time `npm run seed`, `--reset`, where uploads live, and the test commands. Link to spec §9 for the VPS checklist.

- [ ] **Step 3: Run every check**

Run: `npm run lint && npm run typecheck && npm test && npm run test:integration`, then the e2e run from "Running against the test database".
Expected: all pass.

- [ ] **Step 4: Compare screenshots against a fresh baseline**

```bash
git worktree add ../rev-mrs-baseline stage2-baseline && (cd ../rev-mrs-baseline && npm ci && npm run build && npx next start -p 3001 &)
npm run seed -- --reset && npm run build && npm start &          # dev database
node scripts/screenshots.mjs --base-url http://localhost:3001 --out .screenshots/baseline-final
node scripts/screenshots.mjs --base-url http://localhost:3000 --out .screenshots/after
node scripts/compare-screenshots.mjs .screenshots/baseline-final .screenshots/after
```

Expected: only `home@390` and `home@1440` differ, at the three book blurbs (spec §6.1). Open those diff images and confirm nothing else moved. Then run `git worktree remove ../rev-mrs-baseline`.

- [ ] **Step 5: Run Lighthouse**

For each of `/`, `/about`, `/media`, `/shop`, `/shop/solitude`, `/events` and `/contact`, run:
`npx --yes lighthouse http://localhost:3000<path> --preset=desktop --only-categories=performance,accessibility --quiet --chrome-flags="--headless=new" --output=json --output-path=.screenshots/lh<name>.json`

Expected: performance ≥ 0.90 and accessibility ≥ 0.95 in each report.

- [ ] **Step 6: Commit**

```bash
git add src/migrations README.md
git commit -m "docs: content dashboard setup; initial Postgres migration for the VPS"
```
