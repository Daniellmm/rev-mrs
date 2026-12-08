# Rev. Stella ministry website: Media page design

**Date:** 2026-12-08
**Status:** Awaiting review
**Stage:** 3 (Media page), building on the Stage 1 site in `2026-12-08-rev-stella-stage1-design.md`

## 1. Purpose

The Media page is where visitors watch and listen to Rev. Stella's messages. It replaces the current "coming soon" placeholder with a streaming-service experience in the site's own brand. The references are Apple TV first, with Netflix and Prime Video as secondary references.

It brings together three kinds of content:

| Content | Source | Status |
|---|---|---|
| **Messages** (full-length videos) | Her YouTube channel, [@stellaajetomobi](https://www.youtube.com/@stellaajetomobi) | Real, fetched automatically |
| **Shorts** | The same channel | Real, fetched automatically |
| **Audio messages** | Google Drive, per the client; access not yet given | Placeholders for now |

**Success criteria:**
- The page shows her real videos and Shorts.
- New uploads appear within about an hour without a redeploy.
- Audio plays in a player that keeps going as the visitor moves around the site.
- The page meets the same award-level design bar and the same accessibility and performance requirements as the rest of the site.

### Decisions made during design

- **Direction B, "Spotlight"** (Apple TV style) was chosen over a Netflix-style billboard. An editorial scroll, a filterable grid and a watch-first layout were also rejected.
- The spotlight plays a **muted video preview**. It does not use a still image with a slow zoom.
- **Audio keeps playing across pages** in a docked player.
- Videos come from **YouTube's public feeds**, which need no API key. The code is structured so that switching to the YouTube Data API later changes one file.
- These features were left out: **no "+" (save) button**, since the site has no accounts, and **no "More info" panels**, since her YouTube descriptions are only hashtags.

### Out of scope

- Connecting to Google Drive or a podcast host. See §9 for the options and what is needed from the client.
- The YouTube Data API key. It can be added later for all Shorts and video lengths.
- Search, filters, topic pages and sharing buttons.
- Analytics, and comments or likes.

## 2. What the YouTube feeds provide

These figures were checked against her channel on 2026-12-08. The channel ID is `UCIhgk8t2GEJO2vhFm7uYt9g`.

| Feed | URL | Returns |
|---|---|---|
| Full videos | `https://www.youtube.com/feeds/videos.xml?playlist_id=UULF` + `Ihgk8t2GEJO2vhFm7uYt9g` | Her 5 long-form videos (up to the latest 15) |
| Shorts | `https://www.youtube.com/feeds/videos.xml?playlist_id=UUSH` + `Ihgk8t2GEJO2vhFm7uYt9g` | The latest 15 of her roughly 22 Shorts |

- She has no live streams. The `UULV` feed returns 404.
- Each feed entry gives the video ID, title, publish date, view count, description and thumbnail.
- Each entry has **no duration**.
- Descriptions are mostly hashtags, so they are not shown.

**Images by URL pattern**, all on `i.ytimg.com`:
- `vi/{id}/maxresdefault.jpg`: the designed thumbnail, 1280×720, with the title built into the artwork.
- `vi/{id}/maxres1.jpg`, `maxres2.jpg` and `maxres3.jpg`: clean frames from inside the video, 1280×720.
- `vi/{id}/oar2.jpg`: the portrait thumbnail for a Short.
- `vi/{id}/hqdefault.jpg`: a 480×360 fallback.

## 3. Page layout

From top to bottom, under the existing navbar:

### 3.1 Spotlight

- **Slides:**
  - The latest five full videos, or all of them if there are fewer than five.
  - Each slide is a large rounded card (18px radius) about 72% of the content width on desktop. The previous and next slides peek out at the sides, scaled to 92% and dimmed.
  - On phones a slide fills the width minus the page gutters, with a narrow peek.
  - The height follows 16:9, capped at 72vh.
- **Backdrop:**
  - A clean frame from the video. The default is `maxres2.jpg`, the middle frame.
  - The content file can choose frame 1, 2 or 3, or a custom image, for any video.
  - The designed thumbnail is never used here because its built-in title would clash with ours.
- **Slide text:**
  - A small spaced label: `LATEST MESSAGE · 20 NOV 2026` for the newest video, `MESSAGE · 10 SEP 2026` for the rest.
  - The title in Anton capitals, with the **last word** in Instrument Serif italic and red (`accent`). The content file can override which words get the accent.
- **Buttons:**
  - **▶ Watch now** (white pill) opens the theatre (§4.1).
  - A glass circle **sound** button for the muted preview.
- **Muted preview:**
  - **When it runs:** only on the active slide, on screens of `lg` width and up. It does not run when `prefers-reduced-motion: reduce` is set or when `navigator.connection.saveData` is true. Where it doesn't run, the slide stays a still image.
  - **Start:** 2 seconds after a slide becomes active, a muted YouTube player loads behind the slide text. The video starts at `previewStart` seconds, which defaults to 30 and can be set per video.
  - **Fade-in:** the player stays invisible until it reports that it is playing, then fades in over the still frame.
  - **Cover framing:** the player is scaled up to cover the slide and does not receive pointer events. YouTube's own interface never shows.
  - **Sound:** the sound button unmutes the preview. Doing so pauses any audio that is playing (§4.4).
  - **End:** after 20 seconds of preview, or when the video ends, the carousel moves to the next slide.
- **Auto-advance:**
  - Without a preview, each slide shows for 8 seconds.
  - Below the slides, one dash per slide. The active dash is wider and fills like a timer.
  - Auto-advance pauses while the pointer is over the carousel or keyboard focus is inside it, when the carousel is out of view (IntersectionObserver), and when the tab is hidden.
  - A small **pause/play** button sits beside the dashes. WCAG 2.2.2 requires a way to stop content that moves on its own for more than five seconds.
  - With reduced motion, auto-advance is off.
- **Navigation:**
  - Glass circle arrows on desktop.
  - The dashes are buttons labelled "Show slide 2 of 5: {title}".
  - Dragging with a mouse or swiping on touch.
  - ← and → while focus is in the carousel. Steps wrap around using the existing `wrapIndex`.
- **Motion:**
  - Slides move with GSAP: translate, scale and opacity, about 0.8s with an `expo.out` ease.
  - With reduced motion, slides cross-fade instead.
- **Fallback:** if there are no videos (for example the feed failed and nothing is cached), the spotlight shows one branded slide, "Watch Rev. Stella on YouTube ↗", linking to the channel.

### 3.2 Rows

- **Common to all rows:**
  - Each row is a native horizontal scroller with `scroll-snap`, a hidden scrollbar, and its left edge aligned to the page's content edge.
  - On desktop, glass arrow buttons appear at the row's edges on hover or focus and are disabled at the ends. On touch screens, people swipe.
  - Rows fade up as they enter the viewport, using the existing `Reveal`.
  - On hover, a card lifts by 4px and its image zooms to 1.04.
  - A row with no items is not rendered.
  - Every video card is a real link to the video on YouTube. A small client wrapper catches the click and opens our player instead, so without JavaScript the link still works.

The rows, in order:

1. **Continue listening**
   - Shows only on the client, only when the visitor has audio they stopped part-way through (§4.4), and only after hydration. It is not in the server HTML.
   - Square covers with a red progress bar and "16 min left".
2. **Messages**: every full video, including those in the spotlight.
   - 16:9 cards (12px radius) showing the designed thumbnail.
   - Under each card: the title (Inter semibold) and `20 Nov 2026 · 454 views`.
   - Clicking a card opens the theatre.
   - The heading row has "See all on YouTube ↗" on the right.
3. **Shorts**:
   - 9:16 cards (14px radius) showing the portrait thumbnail, with the title and `1.8K views` on a bottom gradient.
   - Clicking a card opens the Shorts viewer at that Short.
   - The heading row has "See all on YouTube ↗", linking to `/@stellaajetomobi/shorts`.
4. **Listen**:
   - Square typographic covers (§5.3), with the title and length under each.
   - Clicking a card plays it in the docked player.
   - The card that's playing shows animated equaliser bars on its cover. These stay still with reduced motion.

### 3.3 Closing band

- The heading "Never miss a *message*", using the accent italic.
- One line of text.
- A **Subscribe on YouTube** pill linking to `https://www.youtube.com/@stellaajetomobi?sub_confirmation=1`.

### 3.4 Headings and metadata

- The page `<h1>`, "Messages and media", is visually hidden.
- Each row heading is an `<h2>`.
- The `metadata` title stays "Media", with a description written for this page.

## 4. Players

### 4.1 Theatre (full videos)

- **Layout:**
  - A full-screen dark overlay. It is a `dialog` with `aria-modal` and is labelled by the video's title.
  - A 16:9 YouTube player, centred, up to 1280px wide, autoplaying with sound. The click that opened it counts as the user gesture browsers require.
  - Under the player: the title, the date, and "Watch on YouTube ↗".
- **Open and close motion:** the panel grows out of the card or slide that was clicked (GSAP Flip, from that element's position and size) and shrinks back on close. With reduced motion it fades.
- **Closing:** Esc, the ✕ button, or a click on the backdrop.
- **Focus and scrolling:** focus is trapped inside while open and returns to the element that opened it. Lenis smooth scrolling is stopped while open, using the existing `useSmoothScroll()` as `MobileMenu` does.
- **Embeds:** all players use `https://www.youtube-nocookie.com/embed/{id}`, YouTube's privacy-enhanced mode, through the YouTube IFrame Player API. The API is loaded once, on first use.
- **Errors:** if the player reports an error, for example because embedding is disabled for that video, the player area is replaced by a "Watch on YouTube ↗" button.
- **Autoplay blocked:** if the browser won't start the video with sound (some phones), the player shows YouTube's own play button and nothing else changes.

### 4.2 Shorts viewer

- A full-screen `dialog`. On phones the Short fills the screen. On desktop it is a 9:16 column at full viewport height, with up and down arrow buttons beside it.
- **Moving between Shorts:** a vertical swipe, the mouse wheel or trackpad (throttled to one step per gesture), ↑ and ↓, or the arrow buttons. Steps stop at the first and last Short and do not wrap.
- **Loading:** only the current Short has a player. The others show their portrait thumbnails. The current Short autoplays with sound.
- **Overlay:** the title and view count sit on the image, along with "Watch on YouTube ↗".
- Closing, focus, scroll locking and errors work as in the theatre.

### 4.3 Video and audio together

- Opening the theatre or the Shorts viewer **pauses the docked audio**. It does not resume on its own.
- The spotlight preview is always muted, so it can run under the audio. Unmuting it pauses the audio.

### 4.4 Audio player

- **Where it lives:**
  - An `AudioPlayerProvider` (a client component) wraps the site in `src/app/layout.tsx` and owns the single `<audio>` element.
  - It lives in the layout, **not** `template.tsx`, because the template remounts on every page change and that would stop playback.
  - Components use it through a `useAudioPlayer()` hook: `play(track, queue)`, `toggle()`, `seek(seconds)`, `skip(±15)`, `setRate()`, `next()`, `prev()`, `close()`, plus the current state.
- **Docked player:**
  - It appears once something is played and stays on every page.
  - It is a glass pill at the bottom centre, up to 640px wide. On phones it is full width minus 16px and sits above the bottom safe area.
  - It shows the cover, title, "Rev. Stella Ajetomobi", play/pause, a progress bar that can be dragged and is a slider for keyboards and screen readers, time left, expand ⌃ and close ✕.
  - Closing stops playback and hides the pill.
- **"Now playing" screen:**
  - Expand opens it as a sheet that slides up from the bottom.
  - It shows a large cover, the title, the progress bar, back and forward 15 seconds, speed (1×, 1.25×, 1.5× and 2×, cycling), and previous and next within the queue.
  - Esc or a swipe down collapses it.
- **Lock-screen controls:** the Media Session API supplies the title, artist, artwork, play, pause, seek and previous/next. Covers are CSS, so artwork falls back to the site icon for now.
- **Remembering position:**
  - Every 5 seconds, on pause and on page hide, `{ trackId, position, duration, updatedAt }` is saved to `localStorage` under `revstella:audio:v1`.
  - This feeds the "Continue listening" row. A track counts as in progress if the position is more than 30 seconds and more than 30 seconds remain.
  - After a reload, the last track comes back in the docked player, paused at its saved position.
- **Errors:** if the audio fails to load, the docked player shows "This message couldn't be played" and stays closable.
- **Keyboard:**
  - When focus is inside the docked player, Space toggles play.
  - The progress bar responds to arrow keys (5 seconds) and Page Up/Page Down (30 seconds).

## 5. Data and content

### 5.1 Types (in `src/content/types.ts`)

```ts
type VideoKind = "message" | "short";
type Video = {
  id: string;            // YouTube video ID
  kind: VideoKind;
  title: string;         // cleaned for display
  heading: RichHeading;  // title split into parts; the last word is the accent unless overridden
  publishedAt: string;   // ISO 8601
  views: number;
  thumbnail: string;     // designed thumbnail (messages) or portrait thumbnail (Shorts)
  frame: ImageAsset;     // clean backdrop for the spotlight
  previewStart: number;  // seconds
  summary?: string;      // only when set in the content file
};
type VideoOverride = Partial<{
  title: string;
  heading: RichHeading;
  summary: string;
  frame: 1 | 2 | 3 | ImageAsset;
  previewStart: number;
  hidden: boolean;
}>;
type CoverStyle = "ember" | "paper" | "graphite" | "flare" | "linen"; // the five cover designs in §5.3
type AudioMessage = {
  id: string;
  title: string;
  heading: RichHeading;   // drives the cover typography
  recordedAt: string;     // ISO 8601
  duration: number;       // seconds, as shown on the card
  src: string;            // audio URL
  cover: CoverStyle;
  placeholder?: boolean;  // shows a "Placeholder" note on the card
};
type MediaLibrary = { spotlight: Video[]; messages: Video[]; shorts: Video[]; audio: AudioMessage[] };
```

### 5.2 Files

| File | Responsibility |
|---|---|
| `src/lib/youtube/feed.ts` | `getChannelFeed(kind)`: fetches and parses one feed. `"use cache"`, with `cacheTag("youtube")`. On success it calls `cacheLife("hours")`. On any failure (network error, non-200 status, or XML that won't parse) it calls `cacheLife("minutes")` and returns `null`, so a failure is retried soon and never kept for an hour (the conditional cache lifetime pattern in the Next 16 docs). Parsing uses `fast-xml-parser`. |
| `src/lib/youtube/titles.ts` | `cleanTitle(raw)`: keeps the first line, removes channel-name endings matching `/\s*(?:\|\|?|[-–—]|\bwith\b)\s*rev\.?\s+stel+a.*$/i` (which also catches "WITH REV. STELAMARIS" and "- Rev Stella"), and collapses spaces. If the title is all capitals, it becomes title case. Small words (a, an, and, at, by, for, in, of, on, or, the, to) stay lower case unless first, and proper nouns are kept from a short list (God, Lord, Jesus, Christ, Holy Spirit, Bethel). `toHeading(title)`: splits off the last word as the accent. |
| `src/lib/youtube/images.ts` | Builds image URLs for an ID and frame, and the fallback chain: frame or `maxresdefault` → `hqdefault`. |
| `src/lib/format.ts` | `formatViews(1801)` → `"1.8K views"`, `formatDate` → `"20 Nov 2026"`, `formatDuration` → `"42 min"` or `"1 hr 04 min"`, `formatClock` → `"26:14"`. |
| `src/content/media.ts` | The channel ID and URLs; page wording (labels, row headings, the closing band); `videoOverrides: Record<string, VideoOverride>`; the placeholder `audioMessages`. |
| `src/lib/media.ts` | `getMediaLibrary()`: fetches both feeds, applies the edits, drops hidden videos, and sorts newest first. The spotlight is the first five messages. If a feed returns `null`, that list is empty. This is the single place to change when the source changes (YouTube API key, Drive or podcast feed). |
| `src/lib/audio-progress.ts` | Pure helpers for the saved-position record: read, write, check whether a track is in progress, and "minutes left". Unit tested, with `localStorage` passed in. |
| `next.config.ts` | Add `images.remotePatterns` for `https://i.ytimg.com/vi/**`, so YouTube images go through the existing `Photo` component. |

### 5.3 Placeholder audio

- Five tracks, each with `placeholder: true`:
  - "Walking in divine purpose", 42 min
  - "The power of a praying woman", 38 min
  - "Grace for every season", 51 min
  - "Back to Bethel, session 1", 1 hr 04 min
  - "Understanding the times", 47 min
- **The sound files** are short clips made with macOS's built-in `say` command and converted to `.m4a`. Each says "This is a placeholder for an audio message from Rev. Stella", followed by a few seconds of silence. They live in `public/audio/placeholders/`. Generating them ourselves means they are original and carry no licence.
- **Shown lengths:** the card shows the length from the data. The player shows the file's real length.
- **Covers** are pure CSS, one design per `CoverStyle`, taken from the approved mockup:
  - `ember`: red radial glow on near-black
  - `paper`: off-white with ink text
  - `graphite`: dark grey gradient
  - `flare`: red glow from the bottom-left
  - `linen`: warm light grey
- **Cover typography:** "AUDIO" at the top left, the heading's plain words in Anton, and the accent word in Instrument Serif italic.

## 6. Changes to existing code

- `src/app/media/page.tsx`: render the spotlight, the rows and the closing band from `getMediaLibrary()`, replacing `PageHero` and `ComingSoon`.
- `src/content/pages.ts` and `PlaceholderPage`:
  - Remove `media` from the placeholder pages.
  - Update the test that checked the Media angled-strip images.
  - Shop and Events keep `PageHero` and `ComingSoon` unchanged.
  - The `media-strip-*.jpg` images stay in `public/` but are no longer used.
- `src/app/layout.tsx`: wrap the content in `AudioPlayerProvider` and render `<DockedPlayer />` after the footer.
- Home "Watch messages" and Teachings "video series" links: no change, as they already point to `/media`.

## 7. Components

| Component | Type | Notes |
|---|---|---|
| `sections/media/Spotlight.tsx` | client | Carousel, timer dashes, pause button, keyboard and drag handling |
| `sections/media/SpotlightPreview.tsx` | client | Muted preview player for the active slide |
| `sections/media/Rail.tsx` | client | Horizontal scroller with edge arrows, used by every row |
| `sections/media/MessageCard.tsx`, `ShortCard.tsx`, `AudioCard.tsx` | server | One card per kind. The markup is rendered on the server inside a small client trigger (`PlayVideoLink` or `PlayAudioButton`) that opens the right player. |
| `sections/media/ContinueListening.tsx` | client | Reads saved progress after hydration |
| `sections/media/AudioCover.tsx` | server | CSS cover designs |
| `sections/media/SubscribeBand.tsx` | server | Closing band |
| `media/Theater.tsx`, `media/ShortsViewer.tsx` | client | Dialogs, with focus trap and scroll lock |
| `media/youtube-player.ts` | client module | Loads the IFrame API once; a small wrapper around the player |
| `media/VideoPlayerProvider.tsx` | client | Opens the theatre or the Shorts viewer from any card; pauses audio |
| `audio/AudioPlayerProvider.tsx`, `audio/DockedPlayer.tsx`, `audio/NowPlayingSheet.tsx` | client | §4.4 |

Server components render all the content: titles, images and links. That means the page is complete and readable without JavaScript. Without JavaScript, cards fall back to plain links to YouTube, and the players need JavaScript.

## 8. Quality requirements

- **Accessibility:** WCAG 2.2 AA, as in Stage 1, plus:
  - the carousel follows the WAI-ARIA carousel pattern (`aria-roledescription="carousel"` and `"slide"`, with a working pause button);
  - dialogs trap focus and return it on close;
  - every control has a label;
  - the progress bar is a proper `slider`;
  - all motion respects reduced motion;
  - text over images has a gradient behind it for contrast.
- **Performance:**
  - Only one YouTube player exists at a time, for the preview or the open player, and the API script loads on first use.
  - Rows load images lazily. Only the active spotlight frame is loaded eagerly.
  - Aim for Lighthouse 90+ performance and 95+ accessibility on desktop, as in Stage 1.
- **Privacy:**
  - All embeds use `youtube-nocookie.com`.
  - The only browser storage is the audio-position record.
- **Responsive:** checked at 390px, 768px, 1280px and 1440px.

## 9. Audio hosting (for the client to decide; not part of this build)

| Option | How | Trade-off |
|---|---|---|
| **A. Keep Google Drive** | Put the audio in one Drive folder shared as "anyone with the link", and add a Google API key. The site lists the folder on the server and streams each file into our player. | No change to their routine. Drive isn't built for streaming, so popular files can hit Google's download limits for a while. Drive gives no durations or artwork. |
| **B. Podcast host** (recommended) | Upload to a podcast host (for example Spotify for Creators, which is free). The site reads its RSS feed the same way it reads YouTube. | The most reliable option, and the messages also reach Spotify and Apple Podcasts. Someone has to move the files over once. |
| **C. Cloud storage** | Files on cheap storage (Cloudflare R2 or Vercel Blob), listed in the site's content, and later in the Sanity dashboard. | Reliable, but each new message is added by hand. |

Whichever option is chosen, only `src/lib/media.ts` (plus a new source module) changes. Cards, covers and players stay as they are.

## 10. Testing and verification

- **Vitest unit tests:**
  - Feed parsing, using saved copies of her real `UULF` and `UUSH` feeds as fixtures in `src/lib/youtube/__fixtures__/`, plus a broken-XML case.
  - `cleanTitle` and `toHeading`, using her real titles. For example, "WHAT DO YOU WANT IN YOUR MARRIAGE? || REV. STELLA AJETOMOBI" → "What Do You Want in Your Marriage?"
  - Merging edits: hidden videos, custom frames, custom headings.
  - The formatters.
  - The audio-progress helpers.
  - The step logic for the spotlight (wraps) and the Shorts viewer (stops at the ends).
- `npm run lint`, `npm run typecheck`, `npm test` and `npm run build` all pass.
- **Browser checks** with Puppeteer at 390px and 1440px:
  - the spotlight renders and advances, and the muted preview fades in on desktop;
  - the theatre opens, plays and closes with Esc, and focus returns;
  - the Shorts viewer steps with the keys;
  - audio keeps playing after navigating from `/media` to `/about`, and "Continue listening" appears after a reload;
  - no console errors.
- **Reduced-motion pass:** no previews, no auto-advance, cross-fades only, and everything usable.
- **Keyboard-only pass:** the carousel, the rows, both dialogs and the audio controls.

## 11. Open items (from the client)

- The audio hosting decision (§9), and access to the Drive folder or podcast feed.
- Optionally, preferred preview frames or images and short summaries for the five messages. These go in `src/content/media.ts`.
- Optionally, a YouTube Data API key, for all Shorts and for showing video lengths.
