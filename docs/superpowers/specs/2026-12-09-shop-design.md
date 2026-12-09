# Rev. Stella ministry website: Shop design

**Date:** 2026-12-09
**Status:** Awaiting review
**Stage:** 3 (Shop page), building on the Stage 1 site in `2026-12-08-rev-stella-stage1-design.md`

## 1. Purpose

The Shop replaces the current "coming soon" placeholder with a bookshop for Rev. Stella's books, courses and teaching series. **This round is a demo.** It is built to be shown to Rev. Stella so that she can react to it and decide how selling should work. It has to look and feel finished, and all of its content is placeholder.

**Success criteria:**
- The demo feels like a real, curated bookshop, in the site's black-and-white style with the italic accent and red highlights.
- Every **Buy** button leads to something real-looking: a "Where to buy" sheet (§5).
- Replacing the placeholder catalogue with her real titles changes only `src/content/shop.ts`. A real cover image is added with one field per item.
- The page meets the same design, accessibility and performance bar as the rest of the site.

### Decisions made during design

- **How people buy is not decided yet.** The client is still choosing between store links, ordering by WhatsApp or email, and on-site checkout. The UI must not commit to any of them: Buy opens a sheet that lists ways to buy, set per format in the content file.
- **Screens:** the `/shop` page plus a page for each item at `/shop/[slug]`. A shop page alone and a mock cart were rejected.
- **Catalogue:** books, plus a few placeholder courses and teaching series. The client doesn't know yet whether Rev. Stella runs any, so these show her where they would go and are easy to remove.
- **Direction: "Editorial bookshop"** was chosen over Media-style streaming rails and a pinned bookshelf scroll.
- **Filter tabs became jump links.** About six books don't need filtering, and courses and series need a different card from books, so they get their own section. The pills under the hero jump to the sections instead of filtering a grid.
- **Prices in both currencies**, naira first: `₦7,500 · $14.99`.
- **Covers are designed in code** (approach A). The placeholder photos are pictures of Bibles, not book covers, so a shop of them would read as stock photography. Typographic 3D covers look like real books, and a real cover image replaces the front face when one is added.
- **No reviews or endorsements.** Made-up praise from made-up people is easy to forget and ship by accident.

### Out of scope

- A cart, checkout, payments, stock or order handling.
- Search, and filters beyond the jump links.
- Switching the About page's books slider from photos to the new covers. It can be done later if the two pages should match.
- Analytics.

## 2. Shop page (`/shop`)

From top to bottom, under the existing navbar. The page `<h1>`, "Books and resources", is visually hidden, as on Media. Section headings are `<h2>`.

### 2.1 Featured hero (black)

- **Which item:** set by `shop.featured.slug` in the content file. Arise & Shine, the newest book, in the placeholder data.
- **Desktop layout:** two columns, text on the left and the cover on the right.
  - A small spaced label: the featured label and the item's detail, for example `NEW RELEASE · 2024` (§6.3, `itemLabel`).
  - The title as a `display-lg` `AccentHeading`, for example **ARISE &** *Shine*.
  - The blurb, then the price: `from ₦4,000 · $7.99` when there are several formats, or the plain price when there is one.
  - **Buy** (white pill) opens the "Where to buy" sheet on the first format. **Details** (outline pill) links to `/shop/[slug]`.
  - On the right, the large 3D cover (§4), tilted, with a soft red radial glow behind it, like the Media closing band's glow.
- **Phones:** the cover sits on top at a smaller size, with the text below.
- **Jump links:** under the hero, a row of pills inside `<nav aria-label="Shop sections">`: **Books**, **Courses**, **Teaching series**. They link to `#books`, `#courses` and `#series`. A pill is only shown when its section has items. Lenis already handles anchor links (`anchors: true`), and each target has a `scroll-margin-top` that clears the floating navbar.
- **Motion:**
  - On load, the cover swings in from a flatter angle and the text reveals, using the existing `SplitReveal` and `Reveal`.
  - On desktop with a fine pointer, the cover tilts up to ±6° toward the pointer, using GSAP `quickTo`.
  - With reduced motion, the cover is still at its resting angle and nothing swings or tilts.

### 2.2 Books (light, paper texture)

- `id="books"`. A heading row: "THE *Library*" on the left, and the number of titles on the right, for example "5 titles".
- **Grid:** 2 columns on phones, 3 from `md` up. Books are sorted newest first.
- **Book card:** the whole card is one link to `/shop/[slug]`.
  - The cover facing front, standing on a light grey tile with a soft shadow.
  - On hover (only where `hover: hover`) the cover lifts 6px and turns about 18° to show its spine. With reduced motion it only lifts.
  - Under the cover: the title (Inter semibold), the formats (`Paperback · Ebook · Audiobook`), and the price, for example `from ₦3,500 · $6.99`.
- Cards fade up in sequence as they enter, using `Reveal`.

### 2.3 Courses and teaching series (black)

- A heading: "GROW IN THE *Word*".
- Two groups, each with an `<h3>` and its own anchor: **Courses** (`id="courses"`) and **Teaching series** (`id="series"`). A group with no items is not rendered. If both are empty, the whole section is not rendered.
- **Wide cards** in two columns from `md` up (one column on phones). Each card is one link to `/shop/[slug]`:
  - a square cover (§4) on the left;
  - on the right, the title, the blurb, the item's `meta` line (`8 weeks · Online`, `6 messages · Audio + study notes`) and the price.
- On hover the cover lifts and the card border brightens.

### 2.4 Closing band

- The heading "Ordering for a church or *group*?", one line about bulk orders, and an **Email the ministry** pill. The pill is a `mailto:` link to the contact email in `site.ts`, with the subject "Bulk order".
- Styled like the Media closing band: centred, with the red glow.

### 2.5 Metadata

- The `metadata` title stays "Shop", with a description written for this page, from the content file.

## 3. Item page (`/shop/[slug]`)

One page design for books, courses and series. A section whose content is missing is left out.

### 3.1 Top (black)

- A small "← All books & resources" link back to `/shop`.
- **Desktop:** two columns. On the left, the large 3D cover, which stays in view (`position: sticky`) while the right column scrolls. On the right:
  - the label (`BOOK · 2024`, `COURSE · 8 WEEKS · ONLINE`, `SERIES · 6 MESSAGES · AUDIO + STUDY NOTES`), see `itemLabel` in §6.3;
  - the title as the page `<h1>`, a `display-md` `AccentHeading`;
  - the blurb;
  - **the purchase panel:**
    - **Format picker:** a `fieldset` of native radio inputs styled as pills, with a visually hidden legend "Format". Arrow keys move between them, as native radios do.
    - Choosing a format updates the price and the format's note underneath, for example "Ships in 3–5 days", "Instant download: PDF and EPUB" or "6 h 20 min, read by Rev. Stella".
    - With one format, the picker is replaced by a plain line, for example "Online course".
    - **Buy** (white pill) opens the "Where to buy" sheet on the chosen format.
- The cover swings in and tilts toward the pointer as in the shop hero (§2.1), with the same reduced-motion rules.
- **Phones:** the cover is on top at a smaller size and is not sticky.

### 3.2 About (light, paper texture)

- An `<h2>` that follows the type: "About the book", "About the course" or "About the series" (from `shop.kinds`).
- The `description` paragraphs, with the `details` list beside them on desktop and below them on phones. It is a `<dl>` of label and value pairs, for example Pages 184, Published 2024, Language English. For a course: Lessons 8, Length 8 weeks, Format Video lessons and workbook.
- **"What's inside"** (only when `contents` is set): a numbered list (`01`, `02` and so on, in Anton) of chapters, lessons or messages. The heading follows the type: "Chapters", "Lessons" or "Messages".

### 3.3 Excerpt (only when `excerpt` is set)

- A short passage from the work, shown with the About page's `BigQuote` component, which already takes a `RichHeading`. A small caption above it says "From the book", "From the course" or "From the series".

### 3.4 More from Rev. Stella

- The heading "More from Rev. *Stella*".
- Three other items, same type first (§6.3, `relatedItems`). Books use the book card (§2.2) and courses and series use the wide card (§2.3), in a grid on the black background. The book card takes a `tone` prop: on black, its tile is dark grey instead of light.

### 3.5 Routing and metadata

- `generateStaticParams` returns every slug, so every item page is built ahead of time. This project has `cacheComponents: true`, which means `dynamicParams` is not available. An unknown slug calls `notFound()` and shows the site's existing 404 page.
- The page reads `params` through the generated `PageProps<'/shop/[slug]'>` type and awaits it, as the Next 16 docs show.
- `generateMetadata` sets the title to the item's title (the layout template adds "· Rev. Stella") and the description to its blurb.
- The navbar's Shop pill stays active on item pages. The existing `isActivePath` already treats `/shop/...` as Shop.

## 4. Covers (`ItemCover`)

Covers are drawn in HTML and CSS, with no image files. They are decorative (`aria-hidden`), because the title is always in the text beside them.

- **Books: 2:3 portrait, three faces in CSS 3D** (`transform-style: preserve-3d`):
  - the front cover;
  - the spine on the left, about 8% of the cover's width and darker than the front, with "REV. STELLA" and the title set sideways in Anton;
  - a strip of page edges on the right, drawn as fine light stripes.
- **Courses and series: square,** like course or album artwork, with no spine. Depth comes from a shadow. A small spaced `COURSE` or `SERIES` mark sits at the top left.
- **Front design:**
  - "REV. STELLA" small and spaced at the top (from `shop.coverAuthor`), a thin rule under it.
  - The title low on the cover: the heading's plain words in Anton capitals and the accent words in Instrument Serif italic.
  - The colours use the same five palettes as the Media audio covers: `ember`, `paper`, `graphite`, `flare` and `linen`. Each item sets `cover`.
- **Shared palettes:** the palette table moves from `AudioCover.tsx` to `src/components/ui/cover-styles.ts`, and both covers import it, so the two sets can't drift apart.
- **A real cover:** when an item has `image`, it fills the front face (through `Photo`, so it is optimised). The spine and page edges are still drawn, from the item's palette.
- **Sizes:**
  - `hero`: the shop hero and the item page. Rests at about `rotateY(-24deg) rotateX(4deg)`.
  - `card`: book cards and wide cards. Faces the front at rest and turns on hover (§2.2).
  - `thumb`: the sheet header. Flat, with no 3D.
- With reduced motion, covers never animate. The hero cover keeps its resting angle.

## 5. "Where to buy" sheet

- **Opens from:** every Buy button (the shop hero and the item page).
- **Shape:**
  - On phones, a bottom sheet up to 85svh tall, which scrolls inside if needed and clears the bottom safe area.
  - From `md` up, a centred panel about 480px wide.
  - In both cases there is a dimmed, blurred backdrop, and the sheet sits above the docked audio player.
- **Dialog behaviour:** `role="dialog"`, `aria-modal="true"`, labelled by its heading "Where to buy". It uses the existing `useDialog` hook, moved from `src/components/media/use-dialog.ts` to `src/components/ui/use-dialog.ts` (and the Media imports updated). That gives:
  - page scrolling and Lenis stopped while open;
  - focus moved inside and kept there;
  - Esc to close.
  - A click on the backdrop or the ✕ button also closes it. Focus goes back to the Buy button that opened it.
- **Header:** a `thumb` cover, the title, the format pills (a plain line when there is one format) and the price for the chosen format.
  - On the item page, the sheet's format pills and the page's picker show the same choice. Changing one changes the other.
- **One row per buy option for the chosen format.** Each row is a single link, with a plain icon, a label, an optional helper line and an arrow. Generic icons only, no store logos. There are three kinds:
  - **`store`:** a bag icon. The label and URL come from the content file, for example "Buy on Amazon" or "Buy on Selar". It opens in a new tab and says so to screen readers.
  - **`whatsapp`:** a speech-bubble icon. A `wa.me` link to the phone number in `site.ts` (digits only), with the order message filled in (§6.3). It opens in a new tab.
  - **`email`:** an envelope icon. A `mailto:` link to the email in `site.ts`, with the subject and message filled in.
- **The placeholder note:** a small line at the bottom, "Ordering is being set up. These links are placeholders." It comes from `shop.notice`, and an empty string hides it.
- **Motion:** the bottom sheet slides up and the desktop panel fades and scales in from 96%, with GSAP, about 0.35s. Closing reverses it. With reduced motion it simply appears and disappears.

## 6. Data and content

### 6.1 Types (in `src/content/types.ts`)

```ts
type Price = { ngn: number; usd: number };

type BuyOption =
  | { kind: "store"; label: string; detail?: string; href: string }
  | { kind: "whatsapp"; label: string; detail?: string }
  | { kind: "email"; label: string; detail?: string };

type ItemFormat = {
  id: string;          // "paperback", "ebook", "audiobook", "course"...
  label: string;       // "Paperback"
  price: Price;
  note?: string;       // "Ships in 3–5 days"
  buy: BuyOption[];    // at least one
};

type ShopItemKind = "book" | "course" | "series";

type ShopItem = {
  slug: string;              // URL segment; books reuse the About and Home ids
  kind: ShopItemKind;
  title: string;
  heading: RichHeading;      // accent parts drive the cover and headings
  blurb: string;
  year: number;              // books: shown in the label; books are sorted newest first
  meta?: string;             // courses and series (required for them): "8 weeks · Online"
  cover: CoverStyle;         // reuses the Media palettes
  image?: ImageAsset;        // a real front cover
  formats: ItemFormat[];     // at least one
  description: string[];
  details: { label: string; value: string }[];
  contents?: string[];       // chapters, lessons or messages
  excerpt?: RichHeading;
};

type ShopContent = {
  title: string;             // the visually hidden h1
  description: string;       // meta description
  coverAuthor: string;       // "Rev. Stella", on covers and spines
  featured: { slug: string; label: string };   // label: "New release"
  sections: {
    // `label`, `courses` and `series` are both the jump-link pills and the group headings
    books: { label: string; heading: RichHeading; count: { one: string; other: string } }; // "title" / "titles"
    resources: { heading: RichHeading; courses: string; series: string };
  };
  kinds: Record<ShopItemKind, {
    label: string;           // "Book": the start of itemLabel, uppercased
    noun: string;            // "book": "About the book", "From the book"
    contents: string;        // "Chapters", "Lessons", "Messages"
    verb: string;            // "order" or "sign up for", in the order message
  }>;
  ui: {
    buy: string;             // "Buy"
    details: string;         // "Details"
    from: string;            // "from"
    back: string;            // "All books & resources"
    format: string;          // the picker's hidden legend
    sheetTitle: string;      // "Where to buy"
    related: RichHeading;    // "More from Rev. Stella"
  };
  closing: { heading: RichHeading; text: string; cta: string; subject: string };
  notice: string;            // the sheet's placeholder note; "" hides it
};
```

`PlaceholderPage` becomes `"events"` only.

### 6.2 Files

| File | Responsibility |
|---|---|
| `src/content/shop.ts` | `shopContent: ShopContent` and `shopItems: ShopItem[]`, marked `// PLACEHOLDER CONTENT` at the top |
| `src/lib/content.ts` | Adds `getShopContent()`, `getShopItems()` and `getShopItem(slug)`, which returns `undefined` for an unknown slug. Pages read the shop only through these, so Stage 2 changes only these bodies. |
| `src/lib/shop.ts` | Pure helpers, below |

### 6.3 Helpers (`src/lib/shop.ts`)

| Function | Result |
|---|---|
| `formatPrice(price)` | `"₦7,500 · $14.99"`. Naira with thousands separators and no decimals. Dollars with cents, except whole amounts: `"$49"`. |
| `fromPrice(formats)` | The price of the cheapest format (by naira), and whether to prefix "from" (more than one format) |
| `itemLabel(item, kindLabel)` | `"BOOK · 2024"`, `"COURSE · 8 WEEKS · ONLINE"`, `"SERIES · 6 MESSAGES · AUDIO + STUDY NOTES"`. The hero passes the featured label instead of the type's, giving `"NEW RELEASE · 2024"`. |
| `booksNewestFirst(items)`, `itemsOfKind(items, kind)` | Ordering for the sections. Courses and series keep content order. |
| `relatedItems(items, item, count = 3)` | Other items of the same type first, in section order, then the rest. Never the item itself. |
| `orderMessage(item, format, verb)` | `"Hello, I'd like to order The Praying Woman (Paperback)."` For courses, whose verb in `shop.kinds` is "sign up for": `"Hello, I'd like to sign up for School of Prayer (Online course)."` |
| `whatsappHref(phone, message)` | `https://wa.me/2340000000000?text=…`. The phone is reduced to digits, and the text is URL-encoded. |
| `emailHref(email, subject, body)` | `mailto:…?subject=…&body=…`, both URL-encoded (spaces as `%20`) |

The price is read out as "₦7,500 or $14.99": the visible `·` is `aria-hidden`, with a visually hidden "or".

### 6.4 Placeholder catalogue

The prices, formats and details are invented placeholders.

| Slug | Kind | Formats (₦ / $) | Cover |
|---|---|---|---|
| `arise-and-shine` (2024, featured) | book | Paperback 7,500 / 14.99 · Ebook 4,000 / 7.99 · Audiobook 6,000 / 11.99 | ember |
| `grace-for-the-waiting` (2021) | book | Paperback 6,500 / 12.99 · Ebook 3,500 / 6.99 | linen |
| `a-house-built-on-the-word` (2018) | book | Paperback 7,000 / 13.99 · Ebook 3,500 / 6.99 · Audiobook 5,500 / 10.99 | graphite |
| `wells-of-wisdom` (2014) | book | Paperback 6,500 / 12.99 · Ebook 3,500 / 6.99 | paper |
| `the-praying-woman` (2010) | book | Paperback 6,000 / 11.99 · Ebook 3,500 / 6.99 · Audiobook 5,000 / 9.99 | flare |
| `school-of-prayer` | course, "8 weeks · Online" | Online course 45,000 / 49 | graphite |
| `women-of-purpose-mentorship` | course, "6 weeks · Live online" | Mentorship 60,000 / 69 | linen |
| `walking-in-dominion` | series, "6 messages · Audio + study notes" | Audio 6,000 / 12 · Audio + study notes 8,000 / 15 | ember |
| `the-fire-on-the-altar` | series, "5 messages · Audio" | Audio download 5,000 / 10 | flare |

- Book titles, years and blurbs match `about.ts`. The series names are deliberately different from the Media page's video series, so they aren't confused.
- **Buy options:**
  - **Paperbacks:** WhatsApp, email, and one store link to `#`.
  - **Digital formats** (ebook, audiobook, audio, online course): two store links to `#` (for example "Buy on Selar" and "Buy on Amazon"), and email.
  - **The live mentorship:** WhatsApp and email.
- Every item has 2–4 description paragraphs and a details list. At least one book, one course and one series have `contents` and an `excerpt`, so the demo shows every section.

## 7. Changes to existing code

- `src/app/shop/page.tsx`: render the shop sections from the getters, replacing `PageHero` and `ComingSoon`.
- New `src/app/shop/[slug]/page.tsx`: the item page (§3).
- `src/content/pages.ts` and `PlaceholderPage`:
  - Remove the `shop` entry.
  - Delete `public/images/placeholders/shop-hero.jpg` and its line in `CREDITS.md`, since nothing else uses it.
  - Events keeps `PageHero` and `ComingSoon` unchanged.
- `src/components/sections/about/BooksSlider.tsx`: "View in shop" links to `/shop/{book.id}`.
- `src/content/teachings.ts` and `Teachings.tsx`: `TEACHING_HREF` becomes `teachingHref(item)`. Book cards go to `/shop/{id}`, and video-series cards still go to `/media`. Its test is updated.
- `src/components/sections/media/AudioCover.tsx`: imports its palettes from `ui/cover-styles.ts` (§4). It looks the same.
- `src/components/media/use-dialog.ts` moves to `src/components/ui/use-dialog.ts`, and `Theater.tsx` and `ShortsViewer.tsx` import it from there.
- `src/content/images.test.ts`: collects images from the shop content too (only items with `image`; none in the placeholder data).
- README: add `shop.ts` to the content table, and replace "Media, Shop and Events: each shows a hero and a Coming soon panel" with a line saying Shop buying links are placeholders and Events is still a placeholder.

## 8. Components

| Component | Type | Notes |
|---|---|---|
| `shop/ItemCover.tsx` | server | 3D book and square covers, three sizes (§4) |
| `shop/CoverTilt.tsx` | client | Wraps the `hero`-size cover on both pages: swing-in on load and the pointer tilt |
| `shop/BuyButton.tsx` | client | Owns the open state. Renders the sheet in a portal. Can be controlled (item page) or hold its own format choice (shop hero). |
| `shop/WhereToBuySheet.tsx` | client | The dialog (§5) |
| `shop/FormatPicker.tsx` | client | Radio pills, used on the page and in the sheet |
| `shop/PurchasePanel.tsx` | client | Item page: picker, price, note and `BuyButton`, sharing one selected format |
| `shop/Price.tsx` | server | `formatPrice` with the screen-reader "or" |
| `shop/icons.tsx` | server | Bag, speech bubble, envelope, arrow |
| `sections/shop/ShopHero.tsx` | server | §2.1, including the jump links |
| `sections/shop/BookCard.tsx`, `ResourceCard.tsx` | server | §2.2 and §2.3 cards, reused in §3.4 |
| `sections/shop/BooksSection.tsx`, `ResourcesSection.tsx` | server | §2.2 and §2.3 |
| `sections/shop/OrderBand.tsx` | server | §2.4 |
| `sections/shop/ItemTop.tsx`, `ItemAbout.tsx`, `RelatedItems.tsx` | server | §3.1, §3.2 and §3.4. §3.3 reuses `BigQuote`. |

Server components render all the content, so both pages are complete and readable without JavaScript. Without JavaScript, the Buy button can't open the sheet; every other link still works.

## 9. Quality requirements

- **Accessibility:** WCAG 2.2 AA, as in the rest of the site, plus:
  - the sheet is a proper modal dialog that traps focus and returns it;
  - the format picker uses native radios in a `fieldset` with a legend;
  - links that open a new tab say so;
  - covers are hidden from screen readers;
  - prices read naturally (§6.3);
  - all motion respects reduced motion.
- **Performance:**
  - Both pages are fully static.
  - The placeholder covers load no images.
  - Client JavaScript is limited to the Buy button and sheet, the purchase panel and the hero tilt.
  - Aim for Lighthouse 90+ performance and 95+ accessibility on desktop, as in Stage 1.
- **Responsive:** checked at 390px, 768px, 1280px and 1440px.

## 10. Testing and verification

- **Vitest unit tests, written before the code:**
  - `formatPrice`: separators, whole and fractional dollars.
  - `fromPrice`: the cheapest format, and one format versus several.
  - `itemLabel` for each type, and with the featured label.
  - `relatedItems`: same type first, never itself, at most three, and fewer when the catalogue is small.
  - `orderMessage`, `whatsappHref` and `emailHref`, including titles with `&`, apostrophes and spaces.
- **Content tests:**
  - slugs are unique and URL-safe (lowercase letters, digits and hyphens);
  - every item has at least one format, and every format at least one buy option;
  - every `store` option has an `href`;
  - courses and series have `meta`;
  - `featured.slug` exists;
  - every About book id and every Home book-card id has a shop item.
- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all pass. The build output lists every `/shop/[slug]` page as prerendered.
- **Browser checks** with Puppeteer at 390px and 1440px:
  - `/shop` renders all sections, and the jump links scroll to them;
  - an item page renders every section, and the format picker updates the price;
  - the sheet opens from the hero and the item page, Tab stays inside, Esc closes it and focus returns to Buy;
  - the WhatsApp and email links contain the right message;
  - About "View in shop" and the Home book cards land on the right item page;
  - an unknown slug shows the 404;
  - no console errors.
- **Reduced-motion pass:** no swing, tilt or cover turning, the sheet appears without animation, and everything stays usable.
- **Keyboard-only pass:** the jump links, the cards, the format picker and the sheet.

## 11. Open items (from the client)

- How she wants to sell: store links (which stores), WhatsApp or email orders, on-site checkout, or a mix. Only the `buy` lists in `shop.ts` change for the first two; checkout would be its own project.
- Her real titles, cover images, descriptions, formats and prices, and whether she runs any courses or teaching series.
- The real WhatsApp number and email for orders (currently the `site.ts` placeholders).
