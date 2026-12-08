# Rev. Stella Stage 1 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the Stage 1 Rev. Stella ministry site. It has the layout shell, full Home and About pages, branded placeholder pages for Media, Shop and Events, a 404 page, the GSAP and Lenis motion system, and a content layer ready for Sanity.

**Architecture:**
- **Pages and data:** pages are Next.js App Router Server Components. They get all content from async getters in `src/lib/content.ts`, which read typed placeholder data in `src/content/`. Stage 2 swaps only the getter bodies.
- **Motion:** animation lives in small client components under `src/components/motion/`, each wrapped in `gsap.matchMedia()` so reduced-motion users and no-JavaScript visitors see final, static content.
- **Photos:** placeholder photos live in `public/images/placeholders/`. They are always rendered through a grayscale `BwImage` wrapper.

**Tech Stack:**
- Next.js 16.5.0 (`cacheComponents` on), React 19.3.1, TypeScript 5, Tailwind CSS 4.3.3 (Turbopack loader, no PostCSS)
- `gsap` 3.15 with ScrollTrigger and SplitText, `@gsap/react` 2.1, `lenis` 1.3
- Vitest 5 (node environment)

**Spec:** `docs/superpowers/specs/2026-12-08-rev-stella-stage1-design.md`

## Global Constraints

- Use npm only. Node is 24.13: use Vitest 5 with `environment: 'node'`, and **do not** install jsdom, because jsdom 31 needs Node 24.15 or later.
- Before using any Next.js API, read its page in `node_modules/next/dist/docs/`. AGENTS.md warns that this version differs from your training data.
- `cacheComponents: true` is enabled. This means two rules:
  - Never read `Date.now()`, `new Date()` or `Math.random()` in a Server Component unless it's inside a `"use cache"` function.
  - Call navigation hooks (`usePathname` and so on) only in a leaf client component wrapped in `<Suspense fallback={null}>`.
- Colours: only the tokens `ink` (`#0a0a0a`) and `paper` (`#fafafa`) plus Tailwind's `neutral-*` greys. No other hues anywhere.
- Fonts, all loaded with `next/font/google`:
  - **Anton:** display text and headings, uppercase
  - **Instrument Serif:** italic accent words
  - **Inter:** body text, labels and UI
  - **Mrs Saint Delafield:** the signature
- Wordmark: "REV." in Anton followed by "Stella" in Instrument Serif italic.
- Every photo is rendered through `BwImage` (CSS grayscale) with `fill` inside a container of fixed aspect ratio and `object-cover`.
- All copy is original placeholder text for Rev. Stella. Nothing is copied from davidabioyeministries.org.
- Every data file holding placeholder content starts with the comment `// PLACEHOLDER CONTENT: replace with the client's real details`.
- Placeholder links and contacts:
  - social links go to `#` with the handle `@handle`
  - the Give button goes to `#`
  - phone `+234 000 000 0000`
  - email `hello@example.com`
- Exact copy fixed by the spec:
  - hero label "WELCOME TO THE MINISTRY OF"
  - tagline "Teaching the Word. Restoring hope. Raising a faithful generation."
  - Meet heading "A VOICE OF *grace* FOR THIS GENERATION"
  - Teachings heading "A TREASURY OF THE *Word*"
  - About closing "SEE WHERE REV. *Stella* IS MINISTERING NEXT"
  - footer scripture, Isaiah 60:1 KJV: "Arise, shine; for thy light is come, and the glory of the LORD is risen upon thee."
- Motion rules:
  - Every animation runs inside `gsap.matchMedia()` under `(prefers-reduced-motion: no-preference)`.
  - Initial hidden states are set only by JavaScript (`gsap.from`, `fromTo` or `set`), never by CSS.
  - Desktop-only motion such as pinning uses `(min-width: 1024px)`.
- Accessibility: WCAG 2.2 AA, a skip link, semantic landmarks, alt text on every image, visible focus states, and a keyboard-operable menu and slider.
- Work on branch `stage-1`. Commit after each task. Every commit message ends with the line `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.

## Review Focus

1. **Client-side navigation leftovers:** after Home → About → Home through the navbar, the page should have exactly one pinned Teachings section, no stray `.pin-spacer` elements, and horizontal scroll should still work. Tested in Task 6, step 6.
2. **Narrow phones (390px) with long text:** giant Anton headings and long card titles should wrap. No page may scroll sideways: `scrollWidth` must not exceed `innerWidth`. Tested in Tasks 5–8 and Task 9.
3. **Reduced motion or JavaScript failing:** all content should be visible and nothing should stay at `opacity: 0`, be clipped or be pinned. Tested in Task 4, step 5, and Task 9, step 4.
4. **Real newsletter input:** leading and trailing spaces, upper-case letters, pressing Enter and submitting twice should all behave sensibly. Errors must be announced to screen readers. Tested in Task 1 (unit) and Task 7, step 4 (browser).
5. **Resizing across 1024px:** crossing the breakpoint either way should switch Teachings between pinned and swipe modes without a broken layout. Tested in Task 6, step 6.

---

### Task 1: Content layer, validation and event logic

**Files:**
- Create: `vitest.config.mts`
- Create: `src/content/types.ts`, `src/content/site.ts`, `src/content/home.ts`, `src/content/about.ts`, `src/content/teachings.ts`, `src/content/events.ts`, `src/content/pages.ts`
- Create: `src/lib/content.ts`, `src/lib/next-event.ts`, `src/lib/events.ts`, `src/lib/validation.ts`
- Modify: `package.json` (scripts)
- Test: `src/lib/validation.test.ts`, `src/lib/events.test.ts`, `src/lib/content.test.ts`

**Interfaces:**
- Produces (`src/content/types.ts`). Every later task uses these:

```ts
export type ImageAsset = { src: string; alt: string };
export type NavItem = { label: string; href: string };
export type HeadingPart = { text: string; accent?: boolean }; // accent = Instrument Serif italic
export type RichHeading = HeadingPart[];
export type SocialPlatform = "instagram" | "youtube" | "facebook" | "x" | "tiktok";
export type SocialLink = { platform: SocialPlatform; label: string; handle: string; href: string };
export type SiteSettings = {
  wordmark: { caps: string; accent: string };       // { caps: "REV.", accent: "Stella" }
  description: string;                               // meta description
  timeZone: string;                                  // "Africa/Lagos"
  nav: NavItem[];                                    // Home, About, Media, Shop, Events
  give: NavItem;                                     // { label: "Give", href: "#" }
  contact: { phone: string; email: string };
  scripture: { text: string; reference: string };
  footerLine: string;                                // "Stay inspired" line
};
export type Stat = { value: number; suffix: string; label: string };
export type TeachingKind = "video-series" | "book";
export type Teaching = { id: string; kind: TeachingKind; title: string; blurb: string; image: ImageAsset };
export type EventItem = { id: string; title: string; startsAt: string; location: string; image: ImageAsset }; // startsAt: ISO 8601 with offset
export type WordForToday = { title: string; date: string; excerpt: string; image: ImageAsset; href: string };
export type Milestone = { year: number; title: string; description: string };
export type Book = { id: string; title: string; year: number; blurb: string; image: ImageAsset };
export type HomeContent = {
  hero: { label: string; tagline: string; portrait: ImageAsset; primaryCta: NavItem; secondaryCta: NavItem };
  meet: { sideLabel: string; label: string; heading: RichHeading; paragraphs: string[]; stats: Stat[]; portrait: ImageAsset; cta: NavItem };
  teachings: { label: string; heading: RichHeading; intro: string; ctas: NavItem[] };
  mission: { words: string[]; quote: RichHeading };
  newsletter: { heading: string; text: string };
  social: { label: string; heading: RichHeading; text: string; collage: ImageAsset[] };
};
export type AboutContent = {
  hero: { portrait: ImageAsset; collage: ImageAsset[]; line: string };
  story: { sideLabel: string; heading: RichHeading; paragraphs: string[]; portrait: ImageAsset };
  quote: RichHeading;
  journey: { label: string; heading: RichHeading; milestones: Milestone[] };
  books: { label: string; heading: RichHeading; items: Book[] };
  closing: { heading: RichHeading; cta: NavItem };
};
export type PlaceholderPage = "media" | "shop" | "events";
export type PageIntro = { title: RichHeading; intro: string; images: ImageAsset[]; comingSoon: string };
```

- Produces (`src/lib/content.ts`). These are async to match Stage 2:
  - `getSiteSettings(): Promise<SiteSettings>`
  - `getSocialLinks(): Promise<SocialLink[]>`
  - `getHomeContent(): Promise<HomeContent>`
  - `getAboutContent(): Promise<AboutContent>`
  - `getTeachings(): Promise<Teaching[]>`
  - `getWordForToday(): Promise<WordForToday>`
  - `getPageIntro(page: PlaceholderPage): Promise<PageIntro>`
- Produces (`src/lib/next-event.ts`): `getNextEvent(): Promise<EventItem | null>`. It's kept separate so tests never import `next/cache`.
- Produces (`src/lib/events.ts`):
  - `selectNextEvent(events: EventItem[], now: Date): EventItem | null`
  - `formatEventDate(iso: string, timeZone: string): string`
- Produces (`src/content/teachings.ts`): `TEACHING_HREF: Record<TeachingKind, string>`, equal to `{ "video-series": "/media", book: "/shop" }`.
- Produces (`src/lib/validation.ts`): `isValidEmail(input: string): boolean`.

- [ ] **Step 1: Branch and test tooling**

Run: `git checkout -b stage-1 && npm install -D vitest@^5 vite-tsconfig-paths`

Create `vitest.config.mts` with `plugins: [tsconfigPaths()]` and `test: { environment: 'node', include: ['src/**/*.test.ts'] }`. Add these scripts to `package.json`:
- `"test": "vitest run"`
- `"typecheck": "tsc --noEmit"`

- [ ] **Step 2: Write failing tests**

`src/lib/validation.test.ts`:

```ts
import { describe, expect, it } from "vitest";
import { isValidEmail } from "./validation";

describe("isValidEmail", () => {
  it.each(["hello@example.com", "a@b.co", "  Hello@Example.COM  ", "first.last+tag@mail.co.uk"])("accepts %j", (v) =>
    expect(isValidEmail(v)).toBe(true));
  it.each(["", "   ", "hello", "hello@", "@example.com", "hello@example", "he llo@example.com", "a@@b.com", `${"a".repeat(250)}@b.com`])(
    "rejects %j", (v) => expect(isValidEmail(v)).toBe(false));
});
```

`src/lib/events.test.ts`. Build events with a helper `ev(id, startsAt)`:
- `selectNextEvent` returns the earliest upcoming event even when the array is unsorted: given `[ev("b","2027-05-01T10:00:00+01:00"), ev("a","2027-03-13T10:00:00+01:00")]` and `now = new Date("2027-01-01T00:00:00Z")`, the result's `id` is `"a"`.
- It ignores past events: given `[ev("past","2026-01-01T10:00:00Z"), ev("next","2027-03-13T10:00:00Z")]`, the result's `id` is `"next"`.
- An event starting exactly at `now` counts as upcoming.
- It returns `null` when every event is in the past, and `null` for `[]`.
- It skips events whose `startsAt` isn't a valid date (for example `"not-a-date"`).
- `formatEventDate("2027-03-13T10:00:00+01:00", "Africa/Lagos")` returns `"Sat 13 Mar 2027"`.
- `formatEventDate("2027-03-13T23:30:00Z", "Africa/Lagos")` returns `"Sun 14 Mar 2027"`, because of the time-zone rollover.

`src/lib/content.test.ts`:
- `getSiteSettings()` returns a `nav` whose hrefs are exactly `["/", "/about", "/media", "/shop", "/events"]`, and `wordmark` equals `{ caps: "REV.", accent: "Stella" }`.
- `getTeachings()` returns 6 items. Each has a `kind` that is a key of `TEACHING_HREF`, and each has a non-empty `image.alt`.
- `getHomeContent()` returns `meet.stats.length === 4` and `social.collage.length === 6`, and `teachings.heading` contains exactly one part with `accent: true` whose text is `"Word"`.
- `getAboutContent()` returns 5–6 `journey.milestones` sorted by ascending `year`, 5 `books.items`, and `hero.collage.length === 8`.
- `getPageIntro("media")` returns `images.length >= 3`, used for the angled strips.
- `getSocialLinks()` returns the platforms `["instagram","youtube","facebook","x","tiktok"]`, every `href === "#"`.

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npm test`
Expected: FAIL with "Cannot find module" or "is not a function" for each file.

- [ ] **Step 4: Implement**

- `isValidEmail`:
  - trim the input
  - reject if it's longer than 254 characters
  - require exactly one `@`, a non-empty local part, no whitespace, and a domain containing a dot with non-empty labels
- `selectNextEvent`: filter to valid dates with `Date.parse(startsAt) >= now.getTime()`, then return the minimum. Don't mutate the input.
- `formatEventDate`: use `Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric", timeZone })`. Build the result from `formatToParts` as `${weekday} ${day} ${month} ${year}`, so the output doesn't depend on ICU punctuation.
- `getNextEvent`:

  ```ts
  export async function getNextEvent() {
    "use cache";
    cacheLife("hours");
    return selectNextEvent(events, new Date());
  }
  ```

  `cacheLife` is imported from `next/cache`.
- Data files:
  - Write warm, reverent, original placeholder copy, using the spec's fixed copy where it gives some.
  - Stats: `30+` Years of ministry, `12+` Books authored, `20+` Nations reached, and `1994` Ordained (with an empty suffix).
  - Use 3 events, all dated in 2027 with a `+01:00` offset. The earliest is `"2027-03-13T10:00:00+01:00"`; Task 6 checks for its formatted date.
  - `home.social.collage` has 6 images and `about.hero.collage` has 8.
  - Image `src` paths point to the filenames listed in Task 2. Every `alt` is descriptive.
  - Each file starts with the placeholder comment from Global Constraints.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npm test && npm run typecheck`
Expected: all tests pass and `tsc` exits 0.

- [ ] **Step 6: Commit**

```bash
git add -A && git commit -m "feat: typed content layer, event selection and email validation

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
```

This commit also picks up the spec, this plan, the `.gitignore` change and `design-refs/`.

---

### Task 2: Placeholder photos

**Files:**
- Create: `public/images/placeholders/*.jpg` (list below)
- Create: `public/images/placeholders/CREDITS.md`
- Test: `src/content/images.test.ts`

**Interfaces:**
- Consumes: every `ImageAsset.src` in `src/content/*.ts` (Task 1).
- Produces: the files those paths name.

**Required files:**

| Files | What they show | Shape | Width |
|---|---|---|---|
| `hero-portrait.jpg`, `meet-portrait.jpg`, `about-portrait.jpg`, `story-portrait.jpg` | A mature African woman in a dignified, preaching or ministering pose | Portrait | 1200px |
| `about-collage-01.jpg` … `about-collage-08.jpg` | Worship, preaching, congregation, Bible study and prayer. These are also reused by the Home social collage. | Mixed | 800px |
| `teaching-video-01.jpg` … `teaching-video-03.jpg` | Speaker or worship scenes | Portrait | 900px |
| `book-01.jpg` … `book-05.jpg` | Books, open Bibles or journals. Book teachings reuse `book-01` to `book-03`. | Portrait | 900px |
| `word-for-today.jpg` | Bible, light or morning | Landscape | 1920px |
| `event-01.jpg` … `event-03.jpg` | Conference or worship crowd | Landscape | 1200px |
| `media-strip-01.jpg` … `media-strip-03.jpg` | Ministry moments, for the angled strips | Portrait | 900px |
| `shop-hero.jpg`, `events-hero.jpg` | Books, and an event crowd | Landscape | 1920px |

Prefer one photographer or shoot for the four portraits, so the "pastor" looks consistent.

- [ ] **Step 1: Write the failing test**

`src/content/images.test.ts` imports every content module, collects every `image.src`, `portrait.src`, `collage[].src` and `images[].src` (walk the objects recursively for `src` keys), and asserts that `fs.existsSync(path.join("public", src))` is true for each. It also asserts every collected `alt` is non-empty.

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm test -- src/content/images.test.ts`
Expected: FAIL, listing the missing paths.

- [ ] **Step 3: Find and download the photos**

Search unsplash.com for each role (for example "older African woman portrait", "African woman preaching", "church worship", "open bible"). Download each with:

`curl -L -o public/images/placeholders/<name>.jpg "https://images.unsplash.com/<photo-path>?w=<width>&q=80&fm=jpg"`

Keep the total under 10 MB.

Write `CREDITS.md` as a table with columns file, photographer, Unsplash URL. Put this note at the top: "Placeholders. Every image must be replaced before public launch."

- [ ] **Step 4: Run the test and confirm it passes**

Run: `npm test`
Expected: all tests pass.

- [ ] **Step 5: Commit**

Message: `feat: add Unsplash placeholder photos with credits`, with the trailer.

---

### Task 3: Design foundation, UI primitives, navbar and footer

**Files:**
- Modify: `src/app/layout.tsx`, `src/app/globals.css`, `src/app/page.tsx` (temporary: just `<h1 className="sr-only">Home</h1>` until Task 6)
- Delete: `public/file.svg`, `public/globe.svg`, `public/next.svg`, `public/vercel.svg`, `public/window.svg`
- Create in `src/components/ui/`: `Container.tsx`, `SectionLabel.tsx`, `Button.tsx`, `Wordmark.tsx`, `Signature.tsx`, `AccentHeading.tsx`, `BwImage.tsx`, `PosterCard.tsx`, `SocialIcon.tsx`
- Create in `src/components/layout/`: `Navbar.tsx`, `NavbarShell.tsx`, `NavActiveMarker.tsx`, `MobileMenu.tsx`, `Footer.tsx`, `SkipLink.tsx`

**Interfaces:**
- Consumes: `getSiteSettings`, `getSocialLinks` and types (Task 1).
- Produces:
  - `AccentHeading({ parts: RichHeading; as?: "h1"|"h2"|"h3"|"p"; className?: string })`. It renders parts in Anton uppercase, and accent parts as `<em>` in Instrument Serif italic with `normal-case` and `1.1em`.
  - `BwImage({ asset: ImageAsset; sizes: string; priority?: boolean; className?: string })`. It wraps `next/image` with `fill`, `object-cover` and the `photo-bw` class, and the parent must be `relative` with an aspect ratio.
  - `Button({ href: string; variant: "solid-light"|"solid-dark"|"outline-light"|"outline-dark"; children })`. It renders `next/link` for internal hrefs and `<a>` otherwise, as a pill shape.
  - `SectionLabel({ children, vertical?: boolean })`. Small Inter capitals with `tracking-[0.32em]`. When `vertical` is set, it's rotated 90° for side labels.
  - `Wordmark({ size: "nav"|"giant"; as?: "span"|"p" })`
  - `Signature({ text?: string })`, with the default text "Rev. Stella"
  - `PosterCard({ href: string; tag: string; title: string; blurb: string; image: ImageAsset })`
  - `SocialIcon({ platform: SocialPlatform })` (inline SVG, `aria-hidden`)
  - `Container({ children, className? })`, with `mx-auto max-w-[1440px] px-5 md:px-10`
- CSS utilities in `globals.css`: `.photo-bw` (`filter: grayscale(1) contrast(1.05)`) and `.paper` (an SVG-noise data-URI background over `paper`, at about 6% opacity).

- [ ] **Step 1: Tokens and fonts**

In `globals.css`, remove the dark-mode `prefers-color-scheme` block and the Arial body font. Add these to `@theme`:
- colours: `--color-ink: #0a0a0a`, `--color-paper: #fafafa`
- fonts: `--font-display`, `--font-accent`, `--font-sans` and `--font-signature`, pointing at the `next/font` variables
- display sizes:
  - `--text-display-xl: clamp(4.5rem, 16vw, 16rem)`
  - `--text-display-lg: clamp(3rem, 9vw, 9rem)`
  - `--text-display-md: clamp(2.25rem, 5vw, 4.5rem)`

Also add a `:focus-visible` outline: 2px solid, with an offset of 3px, in `currentColor`.

In `layout.tsx`, replace Geist with:
- `Anton({ weight: "400" })`
- `Instrument_Serif({ weight: "400", style: ["normal","italic"] })`
- `Inter`
- `Mrs_Saint_Delafield({ weight: "400" })`

Set the metadata:

```ts
{ title: { default: "Rev. Stella", template: "%s · Rev. Stella" }, description }
```

plus `openGraph` (title and description). The `description` comes from `getSiteSettings()` via `generateMetadata`.

The body order is `SkipLink`, `Navbar`, `<main id="main">{children}</main>`, `Footer`.

- [ ] **Step 2: Build the UI primitives**

Build them as described in the Interfaces block above.

- [ ] **Step 3: Navbar**

- `Navbar` is an async server component. It renders `NavbarShell`, which is a client component, with:
  - the Wordmark linking to `/`
  - the desktop links, shown at `md` and up
  - the Give pill
  - `MobileMenu`, shown below `md`
- **Active link:** each link contains `<Suspense fallback={null}><NavActiveMarker href={...} /></Suspense>`.
  - The marker uses `usePathname()` and renders an underline span with `data-active` when the current path matches.
  - The link styles itself with `has-data-active:`.
  - A path matches when `pathname === href`, or when `href !== "/"` and the path starts with `${href}/`.
- **NavbarShell:**
  - It's `fixed inset-x-0 top-0 z-50 bg-ink text-paper`.
  - It hides itself with `translate-y-[-100%]` and a 300ms transform transition when `scrollY > 80` and the user is scrolling down. It shows again on scroll up.
  - Use a `scroll` listener with `{ passive: true }`.
- **MobileMenu:**
  - The trigger button has `aria-expanded` and `aria-controls`.
  - The overlay is `role="dialog" aria-modal="true" aria-label="Menu"`. It's full-screen `bg-ink` with big Anton links and the Give pill.
  - Focus is trapped inside the overlay, `Escape` closes it, and focus returns to the trigger after closing.
  - The page behind can't scroll while it's open (`document.body.style.overflow = "hidden"`).
  - Clicking a link closes it. Don't use `usePathname` here.

- [ ] **Step 4: Footer**

`Footer` is a server component on `bg-ink`. It contains:
- the footer line
- the scripture, with the text in Instrument Serif italic and the reference as a `SectionLabel`
- columns: Quick links (nav), Get in touch (`tel:` and `mailto:` links), and Follow (social links)
- "Have a question? Get in touch" as a `mailto:` link
- `© 2026 Rev. Stella. All rights reserved.`
- `<Wordmark size="giant" />` across the full width at the bottom

`SkipLink` is visually hidden until focused, and targets `#main`.

- [ ] **Step 5: Verify in the browser**

Start the dev server in the background, kept running for later tasks: `npm run dev`.

With Puppeteer MCP at 1440×900, open `http://localhost:3000/` and evaluate:
- `document.querySelectorAll('header nav a').length >= 5`
- the Home link has a `[data-active]` descendant
- `getComputedStyle(document.body).fontFamily` includes "Inter"

At 390×844:
- the desktop links aren't visible
- click the menu button: `[role=dialog]` is visible and `document.activeElement` is inside it
- press `Escape`: the dialog is hidden and focus is back on the trigger

On every page: `document.documentElement.scrollWidth <= window.innerWidth`.

Then run: `npm run lint && npm run typecheck`
Expected: exit code 0.

- [ ] **Step 6: Commit**

Message: `feat: design tokens, fonts, UI primitives, navbar and footer`, with the trailer.

---

### Task 4: Motion system and page transitions

**Files:**
- Create in `src/lib/`: `gsap.ts`, `motion.ts`
- Create in `src/components/motion/`: `SmoothScroll.tsx`, `Reveal.tsx`, `SplitReveal.tsx`, `MaskReveal.tsx`, `Parallax.tsx`, `HorizontalScroll.tsx`, `CountUp.tsx`, `PageTransition.tsx`
- Create: `src/app/template.tsx`
- Modify: `src/app/layout.tsx` (wrap the body content in `SmoothScroll`), `src/components/layout/MobileMenu.tsx` (pause Lenis while open), `src/components/layout/Footer.tsx` (wordmark reveal), `src/app/globals.css` (curtain keyframes)

**Interfaces:**
- Produces in `src/lib/gsap.ts` (a client-only module): it registers `ScrollTrigger`, `SplitText` and `useGSAP`, and re-exports `{ gsap, ScrollTrigger, SplitText, useGSAP }`.
- Produces in `src/lib/motion.ts`:
  - `MOTION_OK = "(prefers-reduced-motion: no-preference)"`
  - `DESKTOP = "(min-width: 1024px)"`
- Produces these components. All are `"use client"`, render their children in the final visible state on the server, and do all animation in `useGSAP` plus `gsap.matchMedia()`:
  - `SmoothScroll({ children })`
    - Lenis (`lenis/react` `ReactLenis root`, `autoRaf: false`) is driven by `gsap.ticker`, and `lenis.on("scroll", ScrollTrigger.update)`.
    - Under reduced motion, it renders children without Lenis.
  - `Reveal({ children, as?: ElementType, delay?: number, y?: number })`: on entering (`start: "top 85%"`), fades from opacity 0 and y 40 (default) to the final state, once.
  - `SplitReveal({ children, as?: ElementType, by: "lines"|"chars", trigger: "load"|"scroll", className? })`: uses `SplitText.create(el, { type: by, mask: by })` to rise from `yPercent: 110` with a 0.04s stagger, and reverts the split on cleanup.
  - `MaskReveal({ children, trigger: "load"|"scroll" })`: animates `clipPath` from `inset(100% 0 0 0)` to `inset(0% 0 0 0)` over 1.2s with `power4.out`.
  - `Parallax({ children, speed: number })`: `yPercent` is `speed * 20` across the element's scroll range with scrubbing. Speed is halved below 1024px.
  - `HorizontalScroll({ children, label: string })`
    - At `DESKTOP` with motion allowed, it pins the section and translates the track by `-(track.scrollWidth - innerWidth)`, with `end: () => "+=" + distance` and `invalidateOnRefresh: true`, and shows a progress bar.
    - Otherwise it renders a native `overflow-x-auto snap-x snap-mandatory` row.
    - The region has `aria-label={label}`.
  - `CountUp({ value: number, suffix?: string })`: the server HTML shows the final `value + suffix`. On entering, it animates from 0 to the value once, and it skips the animation entirely for values ≥ 1000 (years).
  - `PageTransition({ children })`
    - It renders `<div aria-hidden className="curtain" />` plus the children.
    - The curtain lifts using a **CSS** keyframe: `translateY(0)` to `translateY(-100%)` over 0.9s, `cubic-bezier(.76,0,.24,1)`, `forwards`.
    - Under `prefers-reduced-motion: reduce`, the curtain is `display: none`.
    - On mount it calls `lenis?.scrollTo(0, { immediate: true })` (from `useLenis`) or `window.scrollTo(0, 0)`.

  The curtain uses CSS so it can never cover the page if JavaScript fails.
- `template.tsx`: `export default function Template({ children }) { return <PageTransition>{children}</PageTransition>; }`

- [ ] **Step 1: Install**

Run: `npm install gsap@^3.15 @gsap/react@^2.1 lenis@^1.3`

- [ ] **Step 2: Build the motion components and template**

Build `src/lib/gsap.ts`, `src/lib/motion.ts`, the components and `template.tsx` as specified in the Interfaces block.

- [ ] **Step 3: Wire them in**

- Wrap the layout content in `SmoothScroll`.
- In `MobileMenu`, call `lenis?.stop()` when it opens and `lenis?.start()` when it closes. Under `MOTION_OK`, its links stagger in on open: `yPercent` from 100 to 0 with a 0.06s stagger.
- In the footer, wrap the giant wordmark in `Reveal` with `y: 120`.

- [ ] **Step 4: Verify motion is on**

With Puppeteer at 1440×900, open `/` and evaluate:
- `document.documentElement.classList.contains("lenis") === true`
- after 1.2s, `getComputedStyle(document.querySelector(".curtain")).transform` is not `"none"` and its translate Y is roughly `-innerHeight`

Click the "About" nav link: `location.pathname === "/about"` and `scrollY === 0`. There must be no console errors.

- [ ] **Step 5: Verify reduced motion**

Relaunch the Puppeteer MCP browser with reduced motion forced: `puppeteer_navigate` with `launchOptions: { args: ["--force-prefers-reduced-motion"] }`. Confirm that `matchMedia("(prefers-reduced-motion: reduce)").matches === true`.

Then open `/` and check:
- `html.lenis` is absent
- `.curtain` has `display: none`
- every element inside `main` and `footer` has a computed `opacity` of `"1"`

Relaunch the browser without that flag afterwards (`launchOptions: { args: [] }`).

Then run: `npm run lint && npm run typecheck`
Expected: exit code 0.

- [ ] **Step 6: Commit**

Message: `feat: GSAP + Lenis motion system and page-transition curtain`, with the trailer.

---

### Task 5: Placeholder pages and 404

**Files:**
- Create in `src/components/sections/shared/`: `PageHero.tsx`, `ComingSoon.tsx`
- Create: `src/app/media/page.tsx`, `src/app/shop/page.tsx`, `src/app/events/page.tsx`, `src/app/not-found.tsx`

**Interfaces:**
- Consumes: `getPageIntro` (Task 1); `AccentHeading`, `BwImage`, `Button`, `Container` (Task 3); `SplitReveal`, `Reveal`, `Parallax` (Task 4).
- Produces:
  - `PageHero({ intro: PageIntro; variant: "strips" | "single" })`
    - **`strips`:** the first 3 images as tall panels skewed with `clip-path: polygon(...)` into angled slices, from the Mother's Day reference.
    - **`single`:** one full-width image with a dark overlay.
    - In both, the title is an `AccentHeading` at `text-display-lg` with `SplitReveal by="chars" trigger="load"`.
  - `ComingSoon({ text: string })`: a `paper` section with a large "COMING *soon*" heading, the text, and a `Button` to `/`.

- [ ] **Step 1: Build the components and pages**

- Media uses `variant="strips"`. Shop and Events use `"single"`.
- Each page exports `metadata` with the titles `"Media"`, `"Shop"` and `"Events"`.
- `not-found.tsx` has a giant "404" in Anton, the accent line "This page has *wandered*", and a Button to `/`.

- [ ] **Step 2: Verify**

Run: `curl -s -o /dev/null -w "%{http_code}" http://localhost:3000/does-not-exist`
Expected: `404`.

With Puppeteer at 1440 and 390 on `/media`, `/shop` and `/events`:
- `h1` exists
- `document.title` ends with `· Rev. Stella`
- `scrollWidth <= innerWidth`
- no console errors

Take screenshots of `/media` at both widths and check that the angled strips render.

Then run: `npm run lint && npm run typecheck`
Expected: exit code 0.

- [ ] **Step 3: Commit**

Message: `feat: placeholder Media, Shop, Events pages and 404`, with the trailer.

---

### Task 6: Home, part 1: Hero, Meet Rev. Stella and Teachings

**Files:**
- Create in `src/components/sections/home/`: `Hero.tsx`, `NextEventCard.tsx`, `MeetPastor.tsx`, `Teachings.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `getHomeContent`, `getTeachings`, `getSiteSettings`, `TEACHING_HREF` (Task 1); `getNextEvent` (Task 1, `src/lib/next-event.ts`); `formatEventDate` (Task 1); the UI primitives (Task 3); `SplitReveal`, `MaskReveal`, `Parallax`, `Reveal`, `CountUp`, `HorizontalScroll` (Task 4).
- Produces:
  - `Hero({ hero: HomeContent["hero"]; wordmark: SiteSettings["wordmark"]; nextEvent: EventItem | null; timeZone: string })`
  - `NextEventCard({ event: EventItem; timeZone: string })`
  - `MeetPastor({ meet: HomeContent["meet"] })`
  - `Teachings({ teachings: HomeContent["teachings"]; items: Teaching[] })`

- [ ] **Step 1: Hero (dark, `min-h-svh`)**

- Layers: the giant name `REV. Stella` at `text-display-xl` (`SplitReveal by="chars" trigger="load"`) behind a `MaskReveal` portrait (`BwImage priority`, `sizes="(min-width:1024px) 40vw, 90vw"`), with `Parallax speed={-0.5}` on the portrait.
- The label and tagline sit below, with two buttons: primary `solid-light` and secondary `outline-light`.
- `{nextEvent && <NextEventCard …/>}` sits in the bottom-right on `lg` and stacks under the buttons on mobile.
- The card shows the thumbnail, a "NEXT EVENT" label, the title, and `formatEventDate(event.startsAt, timeZone)`. It links to `/events`.

- [ ] **Step 2: MeetPastor (`paper` with the grain texture)**

- A vertical `SectionLabel` on the left, and a label and `AccentHeading`, each line wrapped in `SplitReveal by="lines" trigger="scroll"`.
- Two paragraphs inside `Reveal`.
- A stats row of 4 `CountUp` items, separated by vertical rules.
- A `Signature`, and a portrait in an offset frame: an outlined box shifted by 24px behind the image, with `Parallax speed={0.3}`.
- A `solid-dark` Button.

- [ ] **Step 3: Teachings (dark)**

- The header: label, heading, intro.
- Then `HorizontalScroll label="Teachings and resources"` containing 6 `PosterCard`s. Each card is `w-[78vw] sm:w-[46vw] lg:w-[28vw]` with an aspect ratio of `3/4`. The href comes from `TEACHING_HREF[kind]`, and the tag is "VIDEO SERIES" or "BOOK".
- Then two `outline-light` CTA buttons.

- [ ] **Step 4: Assemble `src/app/page.tsx`**

It's an async page. Await the getters, export `metadata` with the title "Home", and render `Hero`, `MeetPastor` and `Teachings`.

- [ ] **Step 5: Verify the basics**

With Puppeteer at 1440×900 on `/`:
- `h1` text includes "REV."
- an element with the text `Sat 13 Mar 2027` exists
- after scrolling to Teachings, `document.querySelectorAll(".pin-spacer").length === 1`

At 390×844:
- the Teachings track has `overflow-x: auto` and no `.pin-spacer`
- `scrollWidth <= innerWidth`

Take screenshots at both widths.

- [ ] **Step 6: Verify the Review Focus items 1 and 5**

- Click the About nav link, then the Home nav link. Then check `document.querySelectorAll(".pin-spacer").length === 1`, scroll through Teachings, and confirm the track's `transform` changes.
- Resize from 1440 to 900 and back to 1440 (take a Puppeteer screenshot at each width to set the viewport), then check that pinning toggles off and on with no leftover `.pin-spacer` at 900. Check `scrollWidth <= innerWidth` at each size.

Then run: `npm run lint && npm run typecheck`
Expected: exit code 0.

- [ ] **Step 7: Commit**

Message: `feat: home hero, meet the pastor and teachings sections`, with the trailer.

---

### Task 7: Home, part 2: Word for Today, Mission and newsletter, Social

**Files:**
- Create in `src/components/sections/home/`: `WordForToday.tsx`, `Mission.tsx`, `NewsletterForm.tsx`, `Social.tsx`
- Modify: `src/app/page.tsx`

**Interfaces:**
- Consumes: `getWordForToday`, `getHomeContent`, `getSocialLinks`, `isValidEmail` (Task 1); primitives (Task 3); motion components (Task 4).
- Produces:
  - `WordForToday({ word: WordForToday })`
  - `Mission({ mission: HomeContent["mission"]; newsletter: HomeContent["newsletter"] })`
  - `NewsletterForm()`, a client component
  - `Social({ social: HomeContent["social"]; links: SocialLink[] })`

- [ ] **Step 1: WordForToday**

- A full-bleed section, `min-h-[90svh]`.
- `BwImage` background with a `bg-ink/60` overlay. Use a `useGSAP` scrub that scales the image from 1.15 to 1 across the section, inside `MOTION_OK`. It may be a small client child component.
- Centred content: a "WORD FOR TODAY" label, an `AccentHeading` title, the date, the excerpt, and a "Read more" `outline-light` Button to `word.href` (`/media`).

- [ ] **Step 2: Mission (`paper`)**

- `mission.words` stacked at `text-display-lg`, one `SplitReveal by="lines" trigger="scroll"` per word.
- Then the quote as an `AccentHeading` at `text-display-md`.
- Then a "Stay connected" card on `bg-ink`, holding the newsletter heading, the text, and `<NewsletterForm />`.

- [ ] **Step 3: NewsletterForm**

- Use `<form noValidate>` with a labelled `input type="email" name="email" autoComplete="email"`, a Subscribe button, and an `aria-live="polite"` status region.
- On submit, call `preventDefault`. If `isValidEmail(value)` is false, set `aria-invalid="true"` and show "Please enter a valid email address."
- Otherwise:
  - show "Thank you, you're on the list." and clear the input
  - disable the button until the input changes
  - add the comment `// TODO(stage 2): send to mailing service. Nothing is saved yet.`

- [ ] **Step 4: Verify the form (Review Focus item 4)**

With Puppeteer on `/`:
- Type `hello`, press Enter: the status text contains "valid email" and the input has `aria-invalid="true"`.
- Clear it, type `  Hello@Example.COM  `, click Subscribe: the status contains "Thank you" and the input is empty.
- Click Subscribe again: the status still shows "Thank you" and no error appears.

- [ ] **Step 5: Social (dark)**

- 6 collage tiles from `social.collage`, absolutely positioned around the edges, each with `Parallax` at a different `speed` between -0.6 and 0.6. Hide them below `md`, except 2.
- A centred label, heading and text.
- A grid of 5 social cards, each containing `SocialIcon`, the platform label, the handle and an arrow. They're `<a href>` elements with `aria-label` "<label> (link coming soon)".

- [ ] **Step 6: Assemble and verify**

Add the three sections to `page.tsx` after `Teachings`.

With Puppeteer at 1440 and 390 on `/`:
- `scrollWidth <= innerWidth`
- no console errors
- take full-page screenshots

Then run: `npm run lint && npm run typecheck && npm test`
Expected: exit code 0.

- [ ] **Step 7: Commit**

Message: `feat: word for today, mission, newsletter form and social sections`, with the trailer.

---

### Task 8: About page

**Files:**
- Create in `src/components/sections/about/`: `AboutHero.tsx`, `Story.tsx`, `BigQuote.tsx`, `Journey.tsx`, `BooksSlider.tsx`, `ClosingCta.tsx`
- Create: `src/app/about/page.tsx`, `src/lib/carousel.ts`
- Test: `src/lib/carousel.test.ts`

**Interfaces:**
- Consumes: `getAboutContent`, `getSiteSettings` (Task 1); primitives (Task 3); motion components (Task 4).
- Produces:
  - `wrapIndex(index: number, length: number): number`
  - `formatCounter(index: number, length: number): string`, which gives `"01 / 05"`
  - the six section components, each taking its slice of `AboutContent`

- [ ] **Step 1: Write the failing test**

`src/lib/carousel.test.ts`:

```ts
expect(wrapIndex(-1, 5)).toBe(4);
expect(wrapIndex(5, 5)).toBe(0);
expect(wrapIndex(2, 5)).toBe(2);
expect(wrapIndex(-6, 5)).toBe(4);
expect(formatCounter(0, 5)).toBe("01 / 05");
expect(formatCounter(4, 12)).toBe("05 / 12");
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npm test -- src/lib/carousel.test.ts`
Expected: FAIL with "wrapIndex is not a function" or a missing-module error.

- [ ] **Step 3: Implement `wrapIndex` and `formatCounter`**

`wrapIndex` uses `((index % length) + length) % length`.

- [ ] **Step 4: Run the test and confirm it passes**

Run: `npm test`
Expected: PASS.

- [ ] **Step 5: Build the sections**

- **AboutHero (dark):**
  - The centred portrait in a `MaskReveal` (`priority`).
  - The 8 collage tiles placed around it in an asymmetric grid, from the memorial reference, each with `Parallax` at a varying speed.
  - The wordmark at `text-display-xl` below, and `hero.line`. On mobile, show 4 tiles in a 2×2 grid above the portrait.
- **Story (`paper`):** a vertical `SectionLabel`, the heading, 3–4 paragraphs, `Signature`, and a portrait in an offset frame.
- **BigQuote (dark):** the quote as an `AccentHeading` at `text-display-lg` with `SplitReveal by="lines" trigger="scroll"`.
- **Journey (`paper`):**
  - Render it as an `<ol>` timeline with a vertical rule.
  - Each milestone is a `<li>` holding the year in Anton (`text-display-md`), a title and a description, each inside a `Reveal`.
  - On the right edge there's a vertical `SectionLabel` showing the year range, from the first year to the last.
- **BooksSlider (dark, client):**
  - `<section aria-roledescription="carousel" aria-label="Books and ministries">`.
  - Each slide has `role="group" aria-roledescription="slide" aria-label="{n} of {total}"`, and only the active slide is visible.
  - The previous/next buttons have `aria-label`s and use `wrapIndex`. ArrowLeft and ArrowRight work while focus is inside the section.
  - It shows the `formatCounter` text and a "View in shop" Button to `/shop`.
  - There's no autoplay. A 0.5s fade between slides runs only under `MOTION_OK`.
- **ClosingCta (`paper`):** the heading at `text-display-lg` and a `solid-dark` Button to `/events`.

`about/page.tsx` exports `metadata` with the title "About", awaits `getAboutContent()`, and renders the six sections in order.

- [ ] **Step 6: Verify**

With Puppeteer on `/about` at 1440:
- the counter reads `01 / 05`
- click next 5 times: the counter returns to `01 / 05`
- focus the next button and press ArrowLeft: it reads `05 / 05`
- milestone years appear in ascending order

At 390:
- `scrollWidth <= innerWidth`
- screenshots at both widths
- no console errors

Then run: `npm run lint && npm run typecheck && npm test`
Expected: exit code 0.

- [ ] **Step 7: Commit**

Message: `feat: about page with collage hero, story, journey and books slider`, with the trailer.

---

### Task 9: Full verification and handover notes

**Files:**
- Modify: `README.md` (replace the create-next-app text)
- Modify: any file needing fixes found below

- [ ] **Step 1: Static checks and production build**

Run: `npm run lint && npm run typecheck && npm test && npm run build`
Expected:
- everything exits 0
- the build lists `/`, `/about`, `/media`, `/shop`, `/events` and `/_not-found`
- there are no Cache Components prerender errors

- [ ] **Step 2: Production-server pass**

Run `npm start`, in the background, on port 3000; stop the dev server first.

With Puppeteer at 390×844, 768×1024, 1280×800 and 1440×900, on each route `/`, `/about`, `/media`, `/shop`, `/events` and `/nope`:
- no console errors
- `scrollWidth <= innerWidth`
- every `img` has a non-empty `alt`
- take a full-page screenshot

Review the screenshots against the spec's section list and fix any layout breaks.

- [ ] **Step 3: Keyboard pass**

With Puppeteer on `/`:
- The first Tab focuses the skip link. Pressing Enter on it moves focus to `#main`.
- Tabbing reaches every nav link and the Give pill, each with a visible focus outline (`outline-style` isn't `none`).
- At 390 width, the menu opens with Enter, Tab cycles inside the dialog, and Esc closes it.

- [ ] **Step 4: Reduced-motion pass (Review Focus item 3)**

Relaunch the browser with `--force-prefers-reduced-motion`, as in Task 4 step 5. On every route:
- no `.pin-spacer`
- `html.lenis` is absent
- every element in `main` and `footer` has a computed opacity of `1`
- no element has a computed `clip-path` other than `none` or `inset(0%)`

- [ ] **Step 5: Lighthouse (if Chrome is available)**

Run: `npx lighthouse http://localhost:3000/ --preset=desktop --only-categories=performance,accessibility --quiet --chrome-flags="--headless=new" --output=json --output-path=./.superpowers/lighthouse-home.json`

Do the same for `/about`.

Target: performance ≥ 90 and accessibility ≥ 95. Fix the top accessibility issues and record the final scores in the task report. If Chrome can't be launched, record that the step was skipped.

- [ ] **Step 6: README**

Replace the boilerplate with three sections:
1. **Running locally:** `npm run dev`, `npm test` and `npm run build`.
2. **Editing content in Stage 1:** say which file in `src/content/` holds what.
3. **Replacing placeholder photos:** replace the file with the same name in `public/images/placeholders/` (any colour photo works, because it's shown in black and white). Note that a cut-out PNG with a transparent background gives the best hero result. All placeholders must be replaced before launch.

Add a short "Not wired up yet" list: the newsletter, social links, the Give link and contact details.

- [ ] **Step 7: Commit**

Message: `chore: stage 1 verification fixes and README`, with the trailer.
