# Rev. Stella — ministry website

A personal ministry site for Rev. Stella: Home, About, Media, Shop and Events. Black-and-white
layouts with full-colour photos and a red highlight in the navbar.
Built with Next.js 16 (App Router), Tailwind CSS 4, GSAP + ScrollTrigger and Lenis.

This is **Stage 1**: the full design with placeholder content. A content dashboard (Sanity) comes in
Stage 2, and the Media, Shop and Events pages are filled in during Stage 3.

## Running locally

Requires Node 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # unit tests (Vitest)
npm run build      # production build; `npm start` serves it
npm run lint && npm run typecheck
```

## Editing content in Stage 1

All text and image paths live in `src/content/`. Pages read them only through
`src/lib/content.ts`, so in Stage 2 the dashboard replaces those functions and the pages stay as they are.

| File | What it holds |
|---|---|
| `site.ts` | Wordmark, the pastor's full name (home hero), navigation, Give link, contact details, footer scripture and line, social links |
| `home.ts` | Home page: hero, "Meet the pastor" (text and stats), teachings intro, mission words and quote, newsletter text, social section |
| `teachings.ts` | The teaching cards in the Home slider, and where each kind links (`/media` or `/shop`) |
| `events.ts` | Events (the earliest upcoming one fills the hero's "Next event" card) and the Word for Today |
| `about.ts` | About page: hero line, story, quote, journey milestones, books, closing call to action |
| `collage.ts` | The eight ministry photos shared by the About hero and the Home social collage |
| `pages.ts` | Intro text and hero images for the Media, Shop and Events pages |
| `types.ts` | The shape of all of the above. TypeScript flags any field you miss |

Run `npm test` after editing. It checks that every image path exists and that every image has alt text.

## Replacing placeholder photos

Every photo in `public/images/placeholders/` is a stand-in of someone who is **not** Rev. Stella. All of
them must be replaced before launch. `CREDITS.md` in that folder lists where each one came from.

- Replace a file with one of the **same name** and it appears everywhere that photo is used.
- Update the photo's `alt` text in the matching `src/content/` file so it describes the new picture.
- The Home hero uses `hero-cutout.png`: a portrait with the background removed (transparent PNG).
  It was cut out of `hero-portrait.jpg` with macOS's built-in person segmentation (Vision). Replace it
  with a cut-out of the real portrait, keeping the same name; the name letters that cross her are drawn
  as outlines automatically.

## Not wired up yet

- **Newsletter form:** it validates the email and says thank you, but nothing is saved or sent.
- **Social links:** every profile shows `@handle` and links to `#`.
- **Give link (footer):** links to `#` until a giving page or provider is chosen.
- **Contact details:** the phone number and email in `site.ts` are placeholders.
- **Media, Shop and Events:** each shows a hero and a "Coming soon" panel.
# rev-mrs
