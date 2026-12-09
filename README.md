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
| `teachings.ts` | The teaching cards in the Home slider. Video series link to `/media`; books link to their own shop page |
| `events.ts` | Events (the earliest upcoming one fills the hero's "Next event" card) and the Word for Today |
| `about.ts` | About page: hero line, story, quote, journey milestones, books, closing call to action |
| `collage.ts` | The eight ministry photos shared by the About hero and the Home social collage |
| `pages.ts` | Intro text and hero image for the Events page |
| `shop.ts` | Shop: catalogue (books, courses, series), formats, prices in ₦ and $, where-to-buy options, and the page wording. A book's `slug` must match its id in `about.ts` and `teachings.ts` |
| `types.ts` | The shape of all of the above. TypeScript flags any field you miss |

Run `npm test` after editing. It checks that every image path exists and that every image has alt text.

Shop covers are drawn in code. Add `image` to an item in `shop.ts` to use real cover artwork.

## Photos of Rev. Stella

Her own photos are in `public/images/rev/`, cropped from event photos with the event graphics cut off:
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
# 4. Trim the empty space above her head, then save it where the site looks for it
swift scripts/photos/crop-top.swift /tmp/3.png public/images/rev/hero-cutout.png
```

For a regular portrait, step 1 alone is enough, saved as a `.jpg` in 4:5 proportions (width ÷ height = 0.8):
`swift scripts/photos/crop.swift photo.jpg public/images/rev/meet-portrait.jpg 40 0 920 1150`.

## Replacing placeholder photos

Every photo in `public/images/placeholders/` is a stand-in of someone who is **not** Rev. Stella. All of
them must be replaced before launch. `CREDITS.md` in that folder lists where each one came from.

- Replace a file with one of the **same name** and it appears everywhere that photo is used.
- Update the photo's `alt` text in the matching `src/content/` file so it describes the new picture.

## Not wired up yet

- **Newsletter form:** it validates the email and says thank you, but nothing is saved or sent.
- **Social links:** every profile shows `@handle` and links to `#`.
- **Give link (footer):** links to `#` until a giving page or provider is chosen.
- **Contact details:** the phone number and email in `site.ts` are placeholders.
- **Shop buying:** every store link is `#`; WhatsApp and email links use the placeholder contact details. How Rev. Stella sells is still to be decided.
- **Events:** shows a hero and a "Coming soon" panel.
# rev-mrs
