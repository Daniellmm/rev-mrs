# Rev. Stella ministry website: Stage 1 design

**Date:** 2026-12-08
**Status:** Awaiting review
**Stage:** 1 of 3 (look, layout and main structure)

## 1. Purpose

This is a personal ministry website for **Rev. Stella**. It presents who Rev. Stella is, the teachings and resources available, and where Rev. Stella is ministering next. The bar is an award-quality design (Awwwards level): bold typography, black-and-white art direction, and a few polished motion moments.

The audience is church members, followers of the ministry, and new visitors who find Rev. Stella through social media or events.

### Stages

| Stage | Scope |
|---|---|
| **1 (this spec)** | Site shell (navbar, footer, layout), full Home and About pages, branded placeholder pages for Media, Shop and Events, the motion system, and the content layer. Content is hard-coded placeholder data. |
| 2 | Connect a hosted content dashboard (Sanity) so a non-technical admin can manage Events, Media and Shop items. |
| 3 | Media page details once the YouTube channel is confirmed (possibly an automatic feed). |

### Out of scope for Stage 1

- Content dashboard or CMS
- Saving newsletter signups (no mailing service yet)
- Real listings on Media, Shop or Events
- Payments or checkout (the Shop will showcase items and link out to external stores in a later stage)
- Contact form, analytics, and deployment and hosting

## 2. Brand

| Item | Decision |
|---|---|
| Name and logo | Text wordmark: **REV.** in Anton capitals followed by ***Stella*** in Instrument Serif italic |
| Colours | Black and white: near-black `#0a0a0a`, off-white `#fafafa` and a grey scale, plus one red highlight `#e41620` (token `accent`) used for the navbar's current-page and hover pills. All colours are defined as tokens. |
| Photos | Shown in full colour (changed from black and white at the client's request, 2026-12-08) |
| Light-section texture | A very subtle paper or grain texture on white sections (from the Mother's Day poster reference) |

### Typography (option C: condensed capitals with serif accents)

| Role | Font | Notes |
|---|---|---|
| Display and headings | **Anton** | Uppercase, tight leading |
| Accent words | **Instrument Serif**, italic | Mixed into headings, e.g. "A VOICE OF *grace* FOR THIS GENERATION" |
| Body, labels and UI | **Inter** | Labels are small capitals with wide letter-spacing |
| Signature | **Mrs Saint Delafield** | A handwritten "Rev. Stella" signature |

All four are loaded with `next/font/google`, which self-hosts them, avoids layout shift, and needs no external requests at runtime.

## 3. Design references and where they're used

The reference images move from `public/rev mrs/` to `design-refs/` at the project root, so they are not published with the site.

| Reference | Used for |
|---|---|
| Tony Robbins site | Navbar (slim black bar, centred links, white pill button); the "Next event" card in the hero; the Teachings poster-card row; the full-bleed "Word for Today" section; the stacked-word mission list |
| Kevin Spacey site | The giant name in the hero; the "Meet Rev. Stella" block (vertical side label, signature, offset portrait); the About page structure (story, big quote, timeline, books slider); the footer layout |
| Memorial poster | The About hero (centred portrait with a photo collage); the photo collage in the social section |
| Mother's Day poster | The angled photo strips at the top of the Media page; the light-section paper texture. Its colours and gradient tags are **not** used. |

The section structure of the Home page follows davidabioyeministries.org. All text is new, written for Rev. Stella; none of that site's wording is copied.

## 4. Site map and global layout

| Route | Page |
|---|---|
| `/` | Home |
| `/about` | About |
| `/media` | Media (placeholder) |
| `/shop` | Shop (placeholder) |
| `/events` | Events (placeholder) |
| any unknown route | Styled 404 page |

### Navbar

Redesigned at the client's request (2026-12-08) to follow the floating glass navbar of the reference site relixcore-portfolio.vercel.app:
- A fixed, floating glass bar 12px from the top, 90% wide: a capsule on desktop, a rounded card below `lg`. Translucent black with a light blur, a thin white border and a soft inner glow. It stays in place while scrolling.
- The wordmark is on the left and the links (Home, About, Media, Shop, Events) sit on the right as pills. The current page's pill is filled red. On hover or keyboard focus, red liquid rises into the pill with a moving wave on its surface and drains when the pointer leaves; with reduced motion the fill simply fades in.
- **Mobile (below `lg`):** a menu icon opens a black drawer that slides in from the left over a dimmed, blurred page. It holds the wordmark, a close button and the links as pills (current page red). Focus is trapped inside it, Esc or a click outside closes it, and it closes on navigation.
- Give is not in the navbar (changed at the client's request, 2026-12-08); it is a red pill in the footer.

### Footer

- Black. It contains:
  - a short "Stay inspired" line;
  - a scripture verse (Isaiah 60:1, KJV, public domain);
  - quick links to every page;
  - contact details, with a red **Give** pill under them (a placeholder `#` link until a giving link is provided);
  - social links;
  - a "Have a question? Get in touch" line (a `mailto:` link);
  - a copyright line;
  - a **giant "REV. *Stella*" wordmark** across the full width at the bottom, which slides up into view as the footer enters.
- Contact details are obvious placeholders: `+234 000 000 0000` and `hello@example.com`.

### Page transitions

`src/app/template.tsx` renders a black curtain that lifts when each page loads. The scroll position resets to the top on navigation.

## 5. Home page

Sections alternate between dark and light backgrounds.

1. **Hero**, dark, full viewport
   - The pastor's full name, **Rev. Stellamaris Ajetomobi**: a small italic "Rev." above "STELLAMARIS" and "AJETOMOBI" in giant letters. The logo stays "REV. *Stella*".
   - A cut-out portrait (transparent background) rising from the bottom of the section in front of the name, as in the Kevin Spacey reference; its lower part fades into the black. Where a letter crosses her, only the letter's outline shows: the solid name sits behind the portrait and an outlined copy (hidden from screen readers) sits on top. On mobile the portrait sits under the name, overlapping its last line.
   - The placeholder cut-out (`hero-cutout.png`) was made from `hero-portrait.jpg` with macOS Vision person segmentation; a real portrait can be cut out the same way.
   - A small "WELCOME TO THE MINISTRY OF" label and the tagline "Teaching the Word. Restoring hope. Raising a faithful generation."
   - Buttons: **Watch messages** (to `/media`) and **About Rev. Stella** (to `/about`).
   - A **Next event** card in the bottom-right corner, with a thumbnail, title and date, linking to `/events`. Its data comes from `getNextEvent()`. When there is no upcoming event, the card is not rendered.
   - Motion: the name letters rise in on load (SplitText), the portrait is revealed by a clip-path mask, and the portrait has a slight parallax on scroll.
2. **Meet Rev. Stella**, light
   - A vertical side label, "OUR PASTOR", and a "MEET THE PASTOR" label.
   - Heading: "A VOICE OF *grace* FOR THIS GENERATION".
   - Two short bio paragraphs.
   - A stats row: years of ministry, books, nations reached and year ordained, all placeholder values.
   - The signature, and a portrait in an offset frame.
   - A **Learn more about Rev. Stella** button (to `/about`).
   - Motion: the heading lines reveal, the stats count up once, and the portrait has parallax.
3. **Teachings and resources**, dark
   - A "DISCOVER" label, the heading "A TREASURY OF THE *Word*", and an intro line.
   - Six tall poster cards. Each card has an image, a type tag (Video series or Book), a title and one line of text. Video cards link to `/media` and Book cards link to `/shop`.
   - Buttons: **Explore messages** and **Browse the shop**.
   - Motion on desktop (`lg` and up): the section is pinned and the card row scrolls sideways as the user scrolls down, with a progress bar.
   - On mobile and tablet: a native swipe row with scroll snapping.
4. **Word for Today**, a full-bleed photo with a dark overlay
   - A "WORD FOR TODAY" label, a title, a date, a short excerpt, and a **Read more** link to `/media`. There's no devotional page yet; see the open items.
   - Motion: the background image zooms out slightly as the section scrolls through, and the text reveals.
5. **Mission and newsletter**, light with the paper texture
   - The mission statement as stacked giant words, revealed line by line, followed by the large quote.
   - A **Stay connected** card with an email field and a Subscribe button.
   - Behaviour: the email is checked for validity. An invalid address shows an inline error. A valid address shows an in-page confirmation. **Nothing is saved**, and the code marks this clearly as `TODO(stage 2)`.
6. **Follow the ministry**, dark
   - Photo collage tiles around the edges and a heading.
   - Social cards for Instagram, YouTube, Facebook, X and TikTok, with placeholder text `@handle` and links to `#`.
   - Motion: the collage tiles drift with parallax.
7. **Footer**, as described in section 4.

## 6. About page

1. **Hero**: a centred portrait surrounded by a collage of 8–10 smaller ministry photos, with "REV. *Stella*" below. The collage tiles drift at different speeds as the page scrolls.
2. **Story**: a vertical side label "OUR PASTOR", a long-form bio (3–4 paragraphs), the signature, and a portrait in an offset frame.
3. **Big quote**: one saying set across the full width in Anton, with an italic accent word, revealed line by line.
4. **Ministry journey**: a vertical timeline of 5–6 milestones (year, title and one line each), using placeholders. Each milestone reveals as it enters.
5. **Books and ministries**: a black band with a previous/next slider and a counter ("01 / 05"). Each slide has an image, title, year and a link to `/shop`.
6. **Closing call to action**: "SEE WHERE REV. *Stella* IS MINISTERING NEXT", with a button to `/events`.

## 7. Placeholder pages (Media, Shop and Events)

- They share a `PageHero` component: a giant title, a short intro, and an image.
  - **Media** uses angled photo strips, from the Mother's Day poster reference.
  - **Shop** and **Events** use a single full-bleed image.
- A designed **Coming soon** section sits below with a short line about what's coming and a link back Home. It's replaced with real content in Stage 2.
- **404 page**: a giant "404" with an italic accent line and a link Home.

## 8. Motion system

- **Libraries:** `gsap`, with ScrollTrigger and SplitText (free under GSAP's current licence), `@gsap/react` (the `useGSAP` hook, which handles cleanup), and `lenis` for smooth scrolling.
- **`SmoothScroll` provider:** a client component in the root layout that runs Lenis and keeps it in sync with ScrollTrigger.
- **Reusable motion components** in `src/components/motion/`:
  - `Reveal`: fade and rise as the element enters the viewport
  - `SplitText`: line or character reveal for headings
  - `Parallax`: speed-based parallax
  - `HorizontalScroll`: pins a section and scrolls its row sideways on desktop
  - `CountUp`: animates a number up once
- **Reduced motion:** all animation goes through `gsap.matchMedia()`. When `prefers-reduced-motion: reduce` is set, Lenis is off, nothing is pinned, and content is shown in its final state with no motion.
- **Mobile:** no pinning, and parallax intensity is lowered.
- **Rule:** motion never hides content permanently. If JavaScript fails, everything is still visible and readable.

## 9. Content layer

The goal is that Stage 2 (Sanity) changes data fetching only, not components.

- `src/content/types.ts` holds the TypeScript types: `SiteSettings`, `NavItem`, `SocialLink`, `Teaching`, `EventItem`, `Milestone`, `Book`, `WordForToday`, `Stat` and others.
- `src/content/*.ts` holds placeholder data objects that match those types.
- `src/lib/content.ts` holds async getters: `getSiteSettings()`, `getHomeContent()`, `getAboutContent()`, `getTeachings()`, `getNextEvent()`, `getSocialLinks()`.
- Pages and sections receive content **only** through these getters. Pages are Server Components that call the getters and pass plain data to sections.

## 10. Images

- Placeholder photos are Unsplash images of a mature African woman, plus generic ministry and worship scenes. They are downloaded into `public/images/placeholders/` and named by role, for example `hero-portrait.jpg`, `meet-portrait.jpg`, `about-collage-01.jpg` and `word-for-today.jpg`.
- Credits are kept in `public/images/placeholders/CREDITS.md`.
- **The placeholders show real people and must all be replaced before public launch,** so no visitor mistakes a stock photo for Rev. Stella.
- Swapping in a real photo means replacing the file with one of the same name. Photo paths live in the content files.
- All images use `next/image` with explicit `sizes`. The hero portrait has `priority`.

## 11. Code structure

```
src/
  app/
    layout.tsx              fonts, metadata, SmoothScroll, Navbar, Footer
    template.tsx            page-transition curtain
    page.tsx                Home
    about/page.tsx
    media/page.tsx
    shop/page.tsx
    events/page.tsx
    not-found.tsx
    globals.css             Tailwind v4 @theme tokens (colours, fonts, type scale), grain texture
  content/                  types.ts + placeholder data files
  lib/
    content.ts              content getters
    validation.ts           email validation (newsletter)
  components/
    layout/                 Navbar, MobileMenu, Footer, PageTransition
    sections/home/          Hero, MeetPastor, Teachings, WordForToday, Mission, Newsletter, Social
    sections/about/         AboutHero, Story, BigQuote, Journey, BooksSlider, ClosingCta
    sections/shared/        PageHero, ComingSoon
    motion/                 SmoothScroll, Reveal, SplitText, Parallax, HorizontalScroll, CountUp
    ui/                     Button, SectionLabel, Signature, Wordmark, PosterCard, Container
public/images/placeholders/
design-refs/                reference images (not served)
```

**New dependencies:**
- Runtime: `gsap`, `@gsap/react` and `lenis`
- Development: `vitest`

## 12. Quality requirements

- **Accessibility:**
  - WCAG 2.2 AA
  - a "Skip to content" link and semantic landmarks
  - visible focus states and alt text on every image
  - a keyboard-operable menu and slider
  - sufficient contrast (guaranteed by black and white, but text on photos needs an overlay)
- **Performance:**
  - animation code only in client components, with no client JavaScript on purely static sections
  - fonts self-hosted
  - images sized correctly
  - aim for Lighthouse 90+ performance and 95+ accessibility on desktop
- **SEO:** per-page `metadata` (title and description) and basic Open Graph tags.
- **Responsive:** checked at 390px (phone), 768px (tablet), 1280px and 1440px (desktop).

## 13. Testing and verification

- `npm run lint`, `tsc --noEmit` and `npm run build` all pass with no errors.
- Vitest unit tests:
  - email validation (valid, invalid and empty input)
  - content getters return data that matches the types (for example, `getNextEvent()` returns the earliest upcoming event, and `null` when every event is in the past)
- Puppeteer screenshots of every page at 390px and 1440px, with no console errors.
- A reduced-motion pass (emulating `prefers-reduced-motion: reduce`): all content is visible, nothing is pinned, and the page works.
- A keyboard pass: tab through the navbar, open and close the mobile menu with the keyboard and Esc, and operate the books slider.

## 14. Open items (needed from the client, not blocking Stage 1)

- Real photos of Rev. Stella (the hero needs one portrait to cut out; any background works)
- Bio, stats, ministry timeline and favourite quote or mission statement
- Social media links, the giving link and contact details
- YouTube channel confirmation (Stage 3)
- Where "Word for Today → Read more" should lead (a devotional page or Media)
- Domain and hosting (Vercel is the natural fit for Next.js)
