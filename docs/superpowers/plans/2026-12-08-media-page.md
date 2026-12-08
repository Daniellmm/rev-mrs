# Media Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the Media placeholder with an Apple TV-style page:
- a spotlight carousel with muted previews;
- rows for messages, Shorts and audio;
- a full-screen theatre and a vertical Shorts viewer;
- a docked audio player that keeps playing across pages.

**Architecture:**
- **Data:**
  - Server-side, `src/lib/youtube/` fetches and parses her two public YouTube feeds inside `"use cache"`. The cache lasts hours on success and minutes on failure.
  - `src/lib/media.ts` merges the feeds with the edits for individual videos and the placeholder audio from `src/content/media.ts`, producing one `MediaLibrary`.
- **Rendering:**
  - The page is a Server Component that renders all content.
  - Small client components add the carousel, the row arrows, the players and the audio.
- **Audio:** an `AudioPlayerProvider` in the root layout owns one `<audio>` element, so playback survives navigation.
- **Video:** a `VideoPlayerProvider` on the Media page opens the theatre and Shorts dialogs.

**Tech Stack:**
- Next.js 16.5.0 (`cacheComponents: true`), React 19.3.1, TypeScript 5, Tailwind CSS 4.3.3
- `gsap` 3.15 (Flip, ScrollTrigger), `@gsap/react`, `lenis`
- `fast-xml-parser` 5.x (new)
- Vitest 5 (node environment)
- The YouTube IFrame Player API (loaded at runtime from youtube.com)

**Spec:** `docs/superpowers/specs/2026-12-08-media-page-design.md`. Read it before starting any task. Section numbers below (§) refer to it.

## Global Constraints

**Tooling**
- Use npm only. Node is 24.13. Vitest runs with `environment: "node"`. **Do not** install jsdom.
  - Unit tests cover pure functions only.
  - Client components are verified in the browser with Puppeteer.
- Before using a Next.js API, read its page in `node_modules/next/dist/docs/`. AGENTS.md says this version differs from your training data.
- `cacheComponents: true` is on. Never call `Date.now()`, `new Date()` or `Math.random()` in a Server Component outside a `"use cache"` function.
- **Dev server:** this project's dev server is usually already running on **http://localhost:3001**. Next refuses to start a second one for the same project. Use 3001 for browser checks. Start `npm run dev` only if nothing answers there.

**Visual design**
- Colours: only `ink` `#0a0a0a`, `paper` `#fafafa`, `accent` `#e41620` (red, the only hue) and Tailwind `neutral-*`.
- Fonts:
  - `font-display`: Anton, uppercase
  - `font-accent`: Instrument Serif italic
  - `font-sans`: Inter
- Headings with accents use the existing `AccentHeading`. Small spaced labels use `SectionLabel`.

**Motion**
- Every animation runs inside `gsap.matchMedia()` under `MOTION_OK` from `@/lib/motion`. Desktop-only behaviour uses `DESKTOP` (`(min-width: 1024px)`).
- Initial hidden states are set only by JavaScript, never by CSS.

**Stacking order**
- docked player `z-40`
- navbar `z-50` (existing)
- mobile menu `z-[60]` and `z-[70]` (existing)
- theatre, Shorts viewer and "Now playing" sheet `z-[80]`
- skip link `z-[100]` (existing)

**Dialogs**
- `role="dialog"`, `aria-modal="true"`, labelled by the title.
- Focus trap as in `src/components/layout/MobileMenu.tsx`. Focus returns to the opener on close.
- `document.body.style.overflow = "hidden"` and `useSmoothScroll()?.stop()` while open. Both are undone on close **and on unmount**.

**Embeds and storage**
- Embeds use `host: "https://www.youtube-nocookie.com"` through the IFrame API. The API script loads once, on first use.
- The only browser storage is `localStorage["revstella:audio:v1"]`.

**Values fixed by the spec**

| Setting | Value |
|---|---|
| Spotlight slides | 5 newest messages |
| Still slide time | 8000 ms |
| Preview delay | 2000 ms |
| Preview length | 20 s |
| Default `previewStart` | 30 s |
| Slide transition | 0.8 s, `expo.out` |
| Peek scale | 0.92 |
| Slide radius | 18px |
| Slide height | 16:9, max `72vh` |
| Save audio position every | 5 s |
| "In progress" | position > 30 s **and** remaining > 30 s |
| Skip | ±15 s |
| Rates | `[1, 1.25, 1.5, 2]` |
| Progress bar keys | arrows ±5 s, Page Up/Page Down ±30 s |
| Card radius | message 12px, Short 14px |
| Card hover | lift 4px, image scale 1.04 |
| Dock width | max 640px; phones full width minus 16px |

**Copy fixed by the spec**
- `LATEST MESSAGE` and `MESSAGE`
- Row headings: "Continue listening", "Messages", "Shorts", "Listen"
- "See all on YouTube ↗"
- "Never miss a *message*" and "Subscribe on YouTube"
- "Watch Rev. Stella on YouTube ↗"
- "This message couldn't be played"
- "Rev. Stella Ajetomobi"
- "Placeholder"
- Hidden `<h1>`: "Messages and media"

**Workflow**
- Work on branch `feat/media-page`. Commit after each task.
- Every commit message ends with `Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>`.
- Stage only the files the task touched. The user has unrelated uncommitted files (`src/content/about.ts`, `src/content/collage.ts`, and photos under `public/images/rev/` and `src/app/media/*.jpg`). Never stage, move or delete them.

## Review Focus

1. **Messy YouTube titles.** Her real feed has:
   - a title with a line break followed by her name;
   - "WITH REV. STELAMARIS AJETOMOBI", with "Stelamaris" spelt with one L;
   - a double space in "Rev.  Stella".

   Display titles must never include the channel-name ending and must never be empty. Tested in Task 1.
2. **Broken or unavailable `localStorage`.** Safari private mode throws on `setItem`, the stored JSON may be garbage, or the saved track ID may no longer be in the catalogue. Audio must still play, and the restore must skip unknown tracks. Tested in Task 5 (unit) and Task 5's browser step.
3. **Modifier-click or middle-click on a video card** must open YouTube in a new tab like a normal link, not our player. Tested in Task 7's browser step.
4. **One message or none.** A feed with a single `<entry>` parses to an object, not an array. With fewer than two slides the spotlight hides its arrows, dashes and pause button. With none it shows the fallback slide. Tested in Task 2 (unit), Task 3 (unit) and Task 8's browser step.
5. **Leaving the page with a dialog open.** If the visitor presses browser Back while the theatre is open, the next page must scroll normally: body overflow is restored and Lenis is restarted. Tested in Task 7's browser step.

---

### Task 1: Title tidying and display formatters

**Files:**
- Create: `src/lib/youtube/titles.ts`, `src/lib/format.ts`
- Test: `src/lib/youtube/titles.test.ts`, `src/lib/format.test.ts`

**Interfaces:**
- Consumes: `RichHeading` from `@/content/types`
- Produces:
  - `cleanTitle(raw: string): string`
  - `toHeading(title: string): RichHeading`
  - `formatViews(n: number): string`
  - `formatDate(iso: string): string`
  - `formatDuration(seconds: number): string`
  - `formatClock(seconds: number): string`

- [ ] **Step 1: Write the failing tests**

`src/lib/youtube/titles.test.ts`, using her real titles:
```ts
it.each([
  ["WHAT DO YOU WANT IN YOUR MARRIAGE? || REV. STELLA AJETOMOBI", "What Do You Want in Your Marriage?"],
  ["ORDINATION OF GOD'S BLESSINGS || REV. STELLA AJETOMOBI", "Ordination of God's Blessings"],
  ["Powerful Prophetic Declaration & Confession for your Home - Rev Stella Ajetomobi", "Powerful Prophetic Declaration & Confession for your Home"],
  ["PRAY IN SPIRIT WITH REV. STELAMARIS AJETOMOBI", "Pray in Spirit"],
  ["You are responsible for your Measure Of Grace? || Rev.  Stella Ajetomobi", "You are responsible for your Measure Of Grace?"],
  ["Until the Great commission is fulfilled, we cannot say the the nation are His \n\nRev. Stellamaris Aje", "Until the Great commission is fulfilled, we cannot say the the nation are His"],
  ["60th Birthday Celebration of Rev. Stellamaris Ajetomobi", "60th Birthday Celebration of Rev. Stellamaris Ajetomobi"],
  ["14 June 2026", "14 June 2026"],
  ["  TAKE   YOUR PORTION  ", "Take Your Portion"],
  ["|| REV. STELLA AJETOMOBI", "|| REV. STELLA AJETOMOBI"], // never empty: falls back to the trimmed original
])("cleanTitle(%j) → %j", (raw, expected) => expect(cleanTitle(raw)).toBe(expected));

it("toHeading lower-cases the accent word", () =>
  expect(toHeading("What Do You Want in Your Marriage?")).toEqual([
    { text: "What Do You Want in Your " }, { text: "marriage?", accent: true }]));
it("toHeading keeps proper nouns capitalised", () =>
  expect(toHeading("Glory to God")).toEqual([{ text: "Glory to " }, { text: "God", accent: true }]));
it("toHeading accents a one-word title whole", () =>
  expect(toHeading("Amen")).toEqual([{ text: "amen", accent: true }]));
```

`src/lib/format.test.ts`:
```ts
expect(formatViews(1)).toBe("1 view");
expect(formatViews(529)).toBe("529 views");
expect(formatViews(1000)).toBe("1K views");
expect(formatViews(1801)).toBe("1.8K views");
expect(formatViews(2090)).toBe("2.1K views");
expect(formatViews(1_250_000)).toBe("1.3M views");
expect(formatDate("2026-11-20T17:00:05+00:00")).toBe("20 Nov 2026");
expect(formatDate("2026-11-30T23:30:00+00:00")).toBe("1 Dec 2026"); // Africa/Lagos is UTC+1
expect(formatDuration(2520)).toBe("42 min");
expect(formatDuration(3840)).toBe("1 hr 04 min");
expect(formatDuration(45)).toBe("1 min");
expect(formatClock(1574)).toBe("26:14");
expect(formatClock(3850)).toBe("1:04:10");
expect(formatClock(Number.NaN)).toBe("0:00");
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npx vitest run src/lib/youtube/titles.test.ts src/lib/format.test.ts`
Expected: FAIL, modules not found.

- [ ] **Step 3: Implement `cleanTitle` and `toHeading` in `src/lib/youtube/titles.ts`**

`cleanTitle`, in order. This rule replaces the narrower regex in spec §5.2, which missed two of her real titles (Review Focus 1):
1. Keep only the first non-empty line.
2. Remove a trailing channel-name ending with `/\s*(?:\|\|?|[-–—]|\bwith\b)\s*rev\.?\s+stel+a.*$/i`.
3. Collapse runs of whitespace and trim.
4. If the result has no lower-case letters, convert it to title case: every whitespace-separated word gets an upper-case first letter and lower-case rest. The small words `a an and at by for in of on or the to` stay lower case unless first.
5. If the result is empty, return the trimmed, collapsed original.

`toHeading`:
- Split at the last space.
- The accent part is lower-cased unless its letters (with punctuation removed) match `God`, `God's`, `Lord`, `Lord's`, `Jesus`, `Christ`, `Spirit`, `Bethel` or `Zion`.

- [ ] **Step 4: Implement the formatters in `src/lib/format.ts`**

- `formatDate`: `Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "Africa/Lagos" })`.
- `formatViews`: one decimal place, with a trailing `.0` dropped.
- `formatDuration`: rounds to whole minutes, minimum 1.
- `formatClock`: treats NaN or negative input as 0.

- [ ] **Step 5: Run the tests and confirm they pass**

Run: `npx vitest run src/lib/youtube/titles.test.ts src/lib/format.test.ts`
Expected: PASS.

- [ ] **Step 6: Commit**

```bash
git add src/lib/youtube/titles.ts src/lib/youtube/titles.test.ts src/lib/format.ts src/lib/format.test.ts
git commit -m "feat(media): tidy YouTube titles and format views, dates and durations"
```

---

### Task 2: YouTube feed parsing, image URLs and the cached fetch

**Files:**
- Create: `src/lib/youtube/feed.ts`, `src/lib/youtube/images.ts`
- Modify: `next.config.ts`, `package.json` (add `fast-xml-parser`)
- Test: `src/lib/youtube/feed.test.ts`, `src/lib/youtube/images.test.ts`
- Fixtures (already committed): `src/lib/youtube/__fixtures__/messages.xml` (5 entries) and `shorts.xml` (15 entries), captured 2026-12-08

**Interfaces:**
- Produces:
  - `type FeedKind = "messages" | "shorts"`
  - `type FeedEntry = { id: string; title: string; publishedAt: string; views: number }`
  - `parseFeed(xml: string): FeedEntry[]`: throws `Error("Not a YouTube feed")` when there is no `<feed>` root
  - `feedUrl(kind: FeedKind, channelId: string): string`
  - `getChannelFeed(kind: FeedKind): Promise<FeedEntry[] | null>`: cached; `null` on any failure
  - `youtubeImage(id: string, variant: "thumb" | "short" | 1 | 2 | 3): string`
  - `fallbackFor(src: string): string | null`
- Creates: `src/content/media.ts` with a single export, `CHANNEL_ID = "UCIhgk8t2GEJO2vhFm7uYt9g"`. Task 3 adds the rest of the file.

- [ ] **Step 1: Install the parser**

Run: `npm install fast-xml-parser@^5.12.1`
Expected: it is added to `dependencies`.

- [ ] **Step 2: Write the failing tests**

`feed.test.ts` (read fixtures with `fs.readFileSync(path.join(__dirname, "__fixtures__", ...), "utf8")`):
```ts
const messages = parseFeed(messagesXml);
expect(messages).toHaveLength(5);
expect(messages[0]).toEqual({ id: "mKO4UDsEkzI", title: "WHAT DO YOU WANT IN YOUR MARRIAGE? || REV. STELLA AJETOMOBI",
  publishedAt: "2026-11-20T17:00:05+00:00", views: 454 });
expect(messages.map((m) => m.id)).toEqual(["mKO4UDsEkzI", "vT_wwz7_2Tg", "KQDESH4njoc", "BmruScjTb04", "Y1ayAWz8kQU"]);
const shorts = parseFeed(shortsXml);
expect(shorts).toHaveLength(15);
expect(shorts.find((s) => s.id === "Lkvc7dJa2dI")?.views).toBe(2090);
// a feed with exactly one entry still gives an array
expect(parseFeed(oneEntryXml)).toHaveLength(1);   // build oneEntryXml by cutting messagesXml after its first </entry> and appending </feed>
expect(parseFeed('<?xml version="1.0"?><feed xmlns="http://www.w3.org/2005/Atom"></feed>')).toEqual([]);
expect(() => parseFeed("<html><body>Error</body></html>")).toThrow("Not a YouTube feed");
expect(feedUrl("messages", "UCIhgk8t2GEJO2vhFm7uYt9g")).toBe(
  "https://www.youtube.com/feeds/videos.xml?playlist_id=UULFIhgk8t2GEJO2vhFm7uYt9g");
expect(feedUrl("shorts", "UCIhgk8t2GEJO2vhFm7uYt9g")).toBe(
  "https://www.youtube.com/feeds/videos.xml?playlist_id=UUSHIhgk8t2GEJO2vhFm7uYt9g");
```

`images.test.ts`:
```ts
expect(youtubeImage("abc", "thumb")).toBe("https://i.ytimg.com/vi/abc/maxresdefault.jpg");
expect(youtubeImage("abc", "short")).toBe("https://i.ytimg.com/vi/abc/oar2.jpg");
expect(youtubeImage("abc", 2)).toBe("https://i.ytimg.com/vi/abc/maxres2.jpg");
expect(fallbackFor("https://i.ytimg.com/vi/abc/maxres2.jpg")).toBe("https://i.ytimg.com/vi/abc/hqdefault.jpg");
expect(fallbackFor("https://i.ytimg.com/vi/abc/hqdefault.jpg")).toBeNull();
expect(fallbackFor("/images/rev/one.jpg")).toBeNull();
```

- [ ] **Step 3: Run the tests and confirm they fail**

Run: `npx vitest run src/lib/youtube`
Expected: the feed and images tests FAIL. The Task 1 tests still pass.

- [ ] **Step 4: Implement `images.ts` and `parseFeed` and `feedUrl` in `feed.ts`**

- `XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_", isArray: (name) => name === "entry" })`.
- Fields:
  - `id`: `entry["yt:videoId"]`
  - `title`: `entry.title` as a string. `parseTagValue: false` keeps numeric-looking titles as strings.
  - `publishedAt`: `entry.published`
  - `views`: `Number(entry["media:group"]["media:community"]["media:statistics"]["@_views"])`, or 0 when missing
- `feedUrl` replaces the `UC` prefix of the channel ID with `UULF` (messages) or `UUSH` (Shorts).

- [ ] **Step 5: Implement `getChannelFeed` in `feed.ts`**

Read `node_modules/next/dist/docs/app/api-reference/functions/cacheLife.md`, section "Conditional cache lifetimes", first.

```ts
export async function getChannelFeed(kind: FeedKind): Promise<FeedEntry[] | null> {
  "use cache";
  cacheTag("youtube");
  try {
    const res = await fetch(feedUrl(kind, CHANNEL_ID));
    if (!res.ok) throw new Error(`YouTube feed ${kind}: HTTP ${res.status}`);
    const entries = parseFeed(await res.text());
    cacheLife("hours");
    return entries;
  } catch (error) {
    console.error(error);
    cacheLife("minutes");
    return null;
  }
}
```

It is not unit-tested, because `cacheLife` only works inside Next. Task 4 verifies it in the browser.

- [ ] **Step 6: Allow YouTube images in `next.config.ts`**

Add `images: { remotePatterns: [new URL("https://i.ytimg.com/vi/**")] }` next to the existing options.

- [ ] **Step 7: Run the tests and the type check**

Run: `npx vitest run src/lib/youtube && npm run typecheck`
Expected: PASS, no type errors.

- [ ] **Step 8: Commit**

```bash
git add package.json package-lock.json next.config.ts src/lib/youtube/feed.ts src/lib/youtube/feed.test.ts src/lib/youtube/images.ts src/lib/youtube/images.test.ts src/content/media.ts
git commit -m "feat(media): parse and cache the channel's YouTube feeds"
```

---

### Task 3: Media types, content, library assembly and placeholder audio

**Files:**
- Modify: `src/content/types.ts` (add the types in spec §5.1; `PlaceholderPage` becomes `"shop" | "events"`)
- Modify: `src/content/media.ts` (full content)
- Modify: `src/content/pages.ts` (remove the `media` entry)
- Modify: `src/lib/content.test.ts` (delete the "media intro has at least three images" test)
- Create: `src/lib/media.ts`, `public/audio/placeholders/*.m4a`
- Test: `src/lib/media.test.ts`

**Interfaces:**
- Consumes: `FeedEntry`, `getChannelFeed`, `youtubeImage` (Task 2); `cleanTitle`, `toHeading` (Task 1)
- Produces:
  - the types `Video`, `VideoKind`, `VideoOverride`, `CoverStyle`, `AudioMessage` and `MediaLibrary`, exactly as in spec §5.1
  - `src/content/media.ts` exports:
    - `CHANNEL_ID`
    - `channelLinks: { channel: string; videos: string; shorts: string; subscribe: string }`
    - `mediaContent` (the copy object below)
    - `videoOverrides: Record<string, VideoOverride>` (empty `{}` for now)
    - `audioMessages: AudioMessage[]`
  - `buildLibrary(feeds: { messages: FeedEntry[] | null; shorts: FeedEntry[] | null }, overrides: Record<string, VideoOverride>, audio: AudioMessage[]): MediaLibrary`
  - `getMediaLibrary(): Promise<MediaLibrary>`
  - `getAudioMessages(): Promise<AudioMessage[]>`
  - `watchUrl(video: Video): string`: `https://www.youtube.com/watch?v={id}` for messages, `https://www.youtube.com/shorts/{id}` for Shorts

- [ ] **Step 1: Write the failing tests in `src/lib/media.test.ts`**

Use `parseFeed` on the Task 2 fixtures as input.
```ts
const lib = buildLibrary({ messages, shorts }, {}, audioMessages);
expect(lib.messages.map((v) => v.id)).toEqual(["mKO4UDsEkzI", "vT_wwz7_2Tg", "KQDESH4njoc", "BmruScjTb04", "Y1ayAWz8kQU"]);
expect(lib.spotlight.map((v) => v.id)).toEqual(lib.messages.slice(0, 5).map((v) => v.id));
expect(lib.messages[0]).toMatchObject({ kind: "message", title: "What Do You Want in Your Marriage?",
  thumbnail: "https://i.ytimg.com/vi/mKO4UDsEkzI/maxresdefault.jpg", previewStart: 30,
  frame: { src: "https://i.ytimg.com/vi/mKO4UDsEkzI/maxres2.jpg" } });
expect(lib.messages[0].frame.alt).toBe('A still from "What Do You Want in Your Marriage?"');
expect(lib.shorts[0]).toMatchObject({ kind: "short", thumbnail: "https://i.ytimg.com/vi/1P86G66RHC0/oar2.jpg" });
// sorted newest first even if the feed isn't
expect(buildLibrary({ messages: [...messages].reverse(), shorts: [] }, {}, []).messages[0].id).toBe("mKO4UDsEkzI");
// edits
const edited = buildLibrary({ messages, shorts }, {
  mKO4UDsEkzI: { hidden: true },
  vT_wwz7_2Tg: { frame: 3, previewStart: 95, summary: "A word of release.", heading: [{ text: "Ordination of " }, { text: "God's blessings", accent: true }] },
  KQDESH4njoc: { frame: { src: "/images/rev/one.jpg", alt: "Rev. Stella preaching" }, title: "Prophesy Over Your Family!" },
  "1P86G66RHC0": { hidden: true },
}, []);
expect(edited.messages.map((v) => v.id)).not.toContain("mKO4UDsEkzI");
expect(edited.spotlight[0].id).toBe("vT_wwz7_2Tg");
expect(edited.messages[0]).toMatchObject({ previewStart: 95, summary: "A word of release.",
  frame: { src: "https://i.ytimg.com/vi/vT_wwz7_2Tg/maxres3.jpg" },
  heading: [{ text: "Ordination of " }, { text: "God's blessings", accent: true }] });
expect(edited.messages[1]).toMatchObject({ title: "Prophesy Over Your Family!", frame: { src: "/images/rev/one.jpg" } });
expect(edited.shorts.map((v) => v.id)).not.toContain("1P86G66RHC0");
// failed feeds
expect(buildLibrary({ messages: null, shorts: null }, {}, [])).toEqual({ spotlight: [], messages: [], shorts: [], audio: [] });
// a single message: spotlight of one
expect(buildLibrary({ messages: messages.slice(0, 1), shorts: [] }, {}, []).spotlight).toHaveLength(1);
// placeholder audio files exist
for (const track of audioMessages) expect(fs.existsSync(path.join(process.cwd(), "public", track.src))).toBe(true);
```
When an edit sets `title` but not `heading`, the heading is `toHeading(override.title)`.

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npx vitest run src/lib/media.test.ts`
Expected: FAIL.

- [ ] **Step 3: Write the content in `src/content/media.ts`**

- **Header comment:** `// Channel details are real. AUDIO IS PLACEHOLDER CONTENT: replace when the hosting is decided (spec §9).`
- **`CHANNEL_ID`:** `"UCIhgk8t2GEJO2vhFm7uYt9g"`.
- **`channelLinks`:**
  - `channel`: `https://www.youtube.com/@stellaajetomobi`
  - `videos`: `…/videos`
  - `shorts`: `…/shorts`
  - `subscribe`: `…?sub_confirmation=1`
- **`mediaContent`:**
  - `title: "Messages and media"`
  - `description: "Watch Rev. Stella's messages and Shorts, and listen to her audio teachings, all in one place."`
  - `labels: { latest: "LATEST MESSAGE", message: "MESSAGE" }`
  - `rails: { continue: "Continue listening", messages: "Messages", shorts: "Shorts", listen: "Listen" }`
  - `seeAll: "See all on YouTube"`
  - `fallback: { heading: [{ text: "Watch Rev. Stella on " }, { text: "YouTube", accent: true }], cta: "Open the channel" }`
  - `subscribe: { heading: [{ text: "Never miss a " }, { text: "message", accent: true }], text: "Subscribe to Rev. Stella's channel to hear each new message as soon as it's out.", cta: "Subscribe on YouTube" }`
  - `audioError: "This message couldn't be played"`
  - `artist: "Rev. Stella Ajetomobi"`
- **`audioMessages`:** each entry has `placeholder: true` and `src: "/audio/placeholders/{id}.m4a"`.

| `id` | `title` | `heading` | `recordedAt` | `duration` | `cover` |
|---|---|---|---|---|---|
| `walking-in-divine-purpose` | Walking in divine purpose | "Walking in " / *"divine purpose"* | `2026-10-12T10:00:00+01:00` | 2520 | `ember` |
| `the-power-of-a-praying-woman` | The power of a praying woman | "The power of a " / *"praying woman"* | `2026-09-21T10:00:00+01:00` | 2280 | `paper` |
| `grace-for-every-season` | Grace for every season | "Grace for " / *"every season"* | `2026-08-03T10:00:00+01:00` | 3060 | `graphite` |
| `back-to-bethel-session-1` | Back to Bethel, session 1 | "Back to " / *"Bethel"* | `2026-07-18T18:00:00+01:00` | 3840 | `flare` |
| `understanding-the-times` | Understanding the times | "Understanding " / *"the times"* | `2026-06-08T10:00:00+01:00` | 2820 | `linen` |

- [ ] **Step 4: Generate the placeholder audio**

For each `id`, in a temporary directory:
```bash
say -o "$TMP/$id.aiff" "This is a placeholder for an audio message from Rev. Stella. [[slnc 5000]]"
afconvert -f m4af -d aac "$TMP/$id.aiff" "public/audio/placeholders/$id.m4a"
```
Expected: five `.m4a` files, each about 7 seconds long.

- [ ] **Step 5: Implement `src/lib/media.ts`**

- **`buildLibrary`:**
  - Map each `FeedEntry` to a `Video`. `title` is `cleanTitle(raw)` or the edited title. `heading` is `toHeading(title)` or the edited heading. `frame` is an `ImageAsset`: a number becomes `youtubeImage(id, n)`, and the default is frame 2.
  - Drop hidden videos.
  - Sort by `publishedAt`, newest first.
  - `spotlight` is the first 5 messages.
- **`getMediaLibrary`:** awaits both `getChannelFeed` calls with `Promise.all`, then calls `buildLibrary(…, videoOverrides, audioMessages)`.
- **`getAudioMessages`:** returns `audioMessages`.

- [ ] **Step 6: Remove `media` from the placeholder pages**

- In `types.ts`, `PlaceholderPage` becomes `"shop" | "events"`.
- Delete the `media` key in `pages.ts`.
- Delete the media-intro test in `src/lib/content.test.ts`.
- `src/app/media/page.tsx` still calls `getPageIntro("media")`, so replace its body temporarily with `return <h1 className="sr-only">Messages and media</h1>;`. Task 4 rewrites the page.

- [ ] **Step 7: Run everything**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass. `src/content/images.test.ts` still finds more than 20 images.

- [ ] **Step 8: Commit**

```bash
git add src/content/types.ts src/content/media.ts src/content/pages.ts src/lib/content.test.ts src/lib/media.ts src/lib/media.test.ts public/audio/placeholders src/app/media/page.tsx
git commit -m "feat(media): media library from the feeds, video edits and placeholder audio"
```

---

### Task 4: Media page with message and Shorts rows (links only, no players yet)

**Files:**
- Create:
  - `src/components/media/MediaImage.tsx` (client)
  - `src/components/sections/media/Rail.tsx` (client)
  - `src/components/sections/media/MessageCard.tsx`
  - `src/components/sections/media/ShortCard.tsx`
  - `src/components/sections/media/SubscribeBand.tsx`
- Modify: `src/app/media/page.tsx`

**Interfaces:**
- Consumes: `getMediaLibrary`, `watchUrl`, `mediaContent`, `channelLinks` (Task 3); `formatDate`, `formatViews` (Task 1); `fallbackFor` (Task 2)
- Produces:
  - `MediaImage({ asset: ImageAsset; sizes: string; priority?: boolean; className?: string })`: `next/image` with `fill` and `object-cover`. On error it swaps once to `fallbackFor(src)`.
  - `Rail({ id: string; title: string; action?: { label: string; href: string }; children: ReactNode })`
  - `MessageCard({ video: Video })` and `ShortCard({ video: Video })`: each renders `<a href={watchUrl(video)}>` for now. Task 7 wraps them in `PlayVideoLink`.
  - `SubscribeBand()`

- [ ] **Step 1: Build `MediaImage` and `Rail`**

**`Rail`:**
- A `<section aria-labelledby>` with an `<h2>` (Inter, 22px, semibold).
- An optional action link on the right: `{label} ↗`, opening in a new tab with `rel="noopener noreferrer"`.
- A `<ul>` scroller: `flex gap-4 overflow-x-auto snap-x snap-mandatory`, with the scrollbar hidden (`[scrollbar-width:none]`). Its left padding lines up with `Container`: `px-5 md:px-10`, centred to 1440px using `max(…, calc((100vw-1440px)/2 + …))`.
- Glass arrow buttons (`aria-label="Scroll {title} left"` and `"…right"`):
  - shown only under `@media (hover:hover)`;
  - disabled at the ends (update on the `scroll` event and on resize);
  - each click scrolls by 80% of the visible width with `behavior: "smooth"`, or `"auto"` under reduced motion.
- The whole row is wrapped in the existing `Reveal`.

**`MediaImage`:** keeps the current `src` in state and swaps it on `onError` when `fallbackFor` returns a URL.

- [ ] **Step 2: Build the cards and the band**

**`MessageCard`:**
- A `<li className="snap-start shrink-0 w-[78vw] sm:w-[330px]">`.
- 16:9 `MediaImage` of `thumbnail`, 12px radius.
- Under it: the title (`text-[15px] font-semibold`) and `{formatDate} · {formatViews}` in `text-paper/55`.
- Hover: lift 4px and image scale 1.04, both under `motion-safe:`.

**`ShortCard`:**
- Width `w-[170px]`, 9:16, 14px radius.
- A bottom gradient with the title clamped to 3 lines, and the views.

**`SubscribeBand`:**
- A `Container`, centred.
- `AccentHeading` of `mediaContent.subscribe.heading` with `className="text-display-md"`.
- The text line.
- `Button variant="solid-light" href={channelLinks.subscribe}`.

- [ ] **Step 3: Write the page**

`src/app/media/page.tsx`:
- `metadata = { title: "Media", description: mediaContent.description }`.
- An `<h1 className="sr-only">` with `mediaContent.title`.
- An empty placeholder `<div>` where the spotlight goes (Task 8).
- The Messages rail with action `{ label: seeAll, href: channelLinks.videos }`.
- The Shorts rail with action `{ label: seeAll, href: channelLinks.shorts }`.
- `SubscribeBand`.
- Leave a gap between the rails for the Listen row (Task 5).
- Rails with no items are not rendered.
- The page background is `bg-ink text-paper`. Top padding clears the fixed navbar.

- [ ] **Step 4: Check it in the browser at 1440px and 390px (http://localhost:3001/media)**

Expected:
- 5 message cards and 15 Short cards with real titles, for example "What Do You Want in Your Marriage?".
- Dates like "20 Nov 2026" and views like "2.1K views".
- No console errors.
- `document.documentElement.scrollWidth <= innerWidth`.
- The row arrows scroll the row and are disabled at the ends.

- [ ] **Step 5: Run the checks and commit**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.
```bash
git add src/components/media/MediaImage.tsx src/components/sections/media src/app/media/page.tsx
git commit -m "feat(media): message and Shorts rows from the live feed"
```

---

### Task 5: Audio player that keeps playing across pages (provider, Listen row, docked player)

**Files:**
- Create:
  - `src/lib/audio-progress.ts`, `src/lib/audio-progress.test.ts`
  - `src/components/audio/AudioPlayerProvider.tsx`
  - `src/components/audio/DockedPlayer.tsx`
  - `src/components/audio/ProgressSlider.tsx`
  - `src/components/sections/media/AudioCover.tsx`
  - `src/components/sections/media/AudioCard.tsx`
  - `src/components/audio/PlayAudioButton.tsx`
- Modify:
  - `src/app/layout.tsx` (becomes `async`; wraps the content in the provider; renders `<DockedPlayer />` after `<Footer />`)
  - `src/app/media/page.tsx` (adds the Listen rail)

**Interfaces:**
- Produces, in `audio-progress.ts`:
  - `PROGRESS_KEY = "revstella:audio:v1"`
  - `type ProgressEntry = { position: number; duration: number; updatedAt: number }`
  - `type ProgressStore = { last: string | null; tracks: Record<string, ProgressEntry> }`
  - `readProgress(storage: Pick<Storage, "getItem">): ProgressStore`
  - `saveProgress(storage: Pick<Storage, "setItem">, store: ProgressStore, trackId: string, position: number, duration: number, now: number): ProgressStore`: never throws
  - `isInProgress(entry: ProgressEntry): boolean`
  - `inProgressIds(store: ProgressStore): string[]`: newest first
  - `minutesLeft(entry: ProgressEntry): number`
  - `RATES = [1, 1.25, 1.5, 2] as const`
  - `nextRate(rate: number): number`
- Produces, as the hook `useAudioPlayer()`, with this state and these methods:

```ts
{
  tracks: AudioMessage[]; track: AudioMessage | null; queue: AudioMessage[];
  playing: boolean; position: number; duration: number; rate: number;
  error: boolean; expanded: boolean; progress: ProgressStore;
  play(track: AudioMessage, queue?: AudioMessage[]): void; pause(): void; toggle(): void;
  seek(seconds: number): void; skip(delta: number): void; setRate(rate: number): void;
  next(): void; prev(): void; close(): void; setExpanded(open: boolean): void;
}
```

- Produces: `AudioPlayerProvider({ tracks: AudioMessage[]; children })`
- Produces: `AudioCover({ track: AudioMessage; size?: "card" | "art" | "hero" })`
- Produces: `ProgressSlider({ position: number; duration: number; onSeek(seconds: number): void; label: string })`, a `role="slider"`

- [ ] **Step 1: Write the failing tests in `audio-progress.test.ts`**

```ts
const memory = () => { const m = new Map<string, string>(); return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) }; };
expect(readProgress(memory())).toEqual({ last: null, tracks: {} });
const s = memory(); s.setItem(PROGRESS_KEY, "{not json"); expect(readProgress(s)).toEqual({ last: null, tracks: {} });
const s2 = memory(); s2.setItem(PROGRESS_KEY, JSON.stringify({ last: 5, tracks: [] })); expect(readProgress(s2)).toEqual({ last: null, tracks: {} });
const store = saveProgress(s, { last: null, tracks: {} }, "a", 120, 2520, 1000);
expect(store).toEqual({ last: "a", tracks: { a: { position: 120, duration: 2520, updatedAt: 1000 } } });
expect(readProgress(s)).toEqual(store);
const throwing = { setItem: () => { throw new DOMException("QuotaExceededError"); } };
expect(() => saveProgress(throwing, store, "a", 130, 2520, 2000)).not.toThrow();
expect(saveProgress(throwing, store, "a", 130, 2520, 2000).tracks.a.position).toBe(130);
expect(isInProgress({ position: 31, duration: 100, updatedAt: 0 })).toBe(true);
expect(isInProgress({ position: 30, duration: 100, updatedAt: 0 })).toBe(false);
expect(isInProgress({ position: 70, duration: 100, updatedAt: 0 })).toBe(false); // 30 s left is not "more than 30"
expect(inProgressIds({ last: "b", tracks: { a: { position: 60, duration: 600, updatedAt: 1 }, b: { position: 60, duration: 600, updatedAt: 2 }, c: { position: 5, duration: 600, updatedAt: 3 } } })).toEqual(["b", "a"]);
expect(minutesLeft({ position: 1574, duration: 2520, updatedAt: 0 })).toBe(16);
expect(nextRate(1)).toBe(1.25); expect(nextRate(2)).toBe(1); expect(nextRate(1.1)).toBe(1);
```

- [ ] **Step 2: Run the tests and confirm they fail**

Run: `npx vitest run src/lib/audio-progress.test.ts`
Expected: FAIL.

- [ ] **Step 3: Implement `audio-progress.ts`, then run the tests**

`readProgress` validates the shape and returns an empty store for anything malformed.
Run: `npx vitest run src/lib/audio-progress.test.ts`
Expected: PASS.

- [ ] **Step 4: Build `AudioPlayerProvider`**

- **The audio element:** one `<audio preload="metadata">`, rendered by the provider itself, so it is never remounted.
- **Saving position:** every 5 s while playing, on `pause`, and on `pagehide`, call `saveProgress(localStorage, …)` and update `progress`.
- **Restoring after reload:** on mount, read the store. If `last` is the id of a track in `tracks`, set `track` to it and seek to the saved position when its metadata loads. Do not autoplay. Ignore ids that aren't in `tracks`.
- **Errors:** on an `error` event, set `error: true` and `playing: false`.
- **Rate:** `setRate` sets `playbackRate`.
- **Skip:** `skip(±15)` clamps to 0 and the duration.
- **Next and previous:** they move within `queue` and stop at its ends. On `ended`, stop playing.
- **Close:** pauses, clears `track` and collapses the sheet.

- [ ] **Step 5: Build `ProgressSlider`, `DockedPlayer`, `AudioCover`, `AudioCard` and `PlayAudioButton`**

**`ProgressSlider`:**
- `role="slider"` with `aria-valuemin`, `aria-valuemax` and `aria-valuenow`, plus `aria-valuetext` as `formatClock(position)` of `formatClock(duration)`.
- Pointer dragging.
- Arrows ±5 s, Page Up/Page Down ±30 s, Home and End.

**`DockedPlayer`:**
- Renders nothing when `track` is null.
- Otherwise a fixed glass pill:
  - `bottom-[max(1rem,env(safe-area-inset-bottom))]` and `z-40`;
  - centred, `max-w-[640px]`; on phones `w-[calc(100%-16px)]`.
- Contents:
  - `AudioCover size="art"`
  - the title and `mediaContent.artist`
  - play/pause (`aria-label` "Play"/"Pause")
  - `ProgressSlider` and the time left as `-{formatClock}`
  - an expand ⌃ button (`aria-label="Open player"`, `aria-expanded`)
  - a close ✕ button (`aria-label="Close player"`)
- When `error` is true, `mediaContent.audioError` replaces the progress area.
- Space toggles play when focus is inside the dock but not on a button.
- It also renders an in-flow spacer with the pill's height, so the footer can scroll clear of it.

**`AudioCover`:**
- A square box with one class per `CoverStyle`, using the approved mockup's gradients (spec §5.3).
- Contents: "AUDIO" at the top left, the plain parts of the heading in Anton, and the accent part in `font-accent` italic. Accent red on the `paper`, `graphite` and `linen` covers; paper-coloured on `ember` and `flare`.
- `size` scales the type: card 196px, art 46px (no text, gradient only), hero up to 360px.

**`AudioCard`:**
- A `<li>`, 196px wide (200px from `md`).
- `PlayAudioButton` wrapping `AudioCover` and the text below it: the title, then `{formatDuration} · Placeholder` when `placeholder` is true.

**`PlayAudioButton({ track, queue, children })`:**
- A `<button>` with `aria-label="Play {title}"`, or `"Pause {title}"` when it's the current playing track.
- Calls `play` or `toggle`.
- When this track is playing, shows three animated equaliser bars over the cover. They stay still under `motion-reduce:`.

- [ ] **Step 6: Wire everything up**

- In `layout.tsx`, `await getAudioMessages()` and wrap the children inside `SmoothScroll` with `<AudioPlayerProvider tracks={…}>`, then render `<DockedPlayer />` after `<Footer />`.
- In `media/page.tsx`, add the Listen rail after Shorts, with no action link.

- [ ] **Step 7: Check it in the browser**

Expected:
1. Press play on "Walking in divine purpose" on `/media`. The dock appears and the time advances.
2. Click "About" in the navbar. The audio keeps playing and the dock stays.
3. Reload. The dock comes back paused at the saved position.
4. Run `localStorage.setItem("revstella:audio:v1", "{bad")` and reload. There are no errors and no dock.
5. Run `localStorage.setItem("revstella:audio:v1", JSON.stringify({ last: "deleted-track", tracks: {} }))` and reload. No dock.
6. Close ✕ hides the dock.
7. Keyboard: tab to the slider. → moves 5 s.

- [ ] **Step 8: Run the checks and commit**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.
```bash
git add src/lib/audio-progress.ts src/lib/audio-progress.test.ts src/components/audio src/components/sections/media/AudioCover.tsx src/components/sections/media/AudioCard.tsx src/app/layout.tsx src/app/media/page.tsx
git commit -m "feat(media): audio player that keeps playing across pages, with a Listen row"
```

---

### Task 6: "Now playing" sheet, lock-screen controls and Continue listening

**Files:**
- Create: `src/components/audio/NowPlayingSheet.tsx`, `src/components/sections/media/ContinueListening.tsx`
- Modify: `src/components/audio/AudioPlayerProvider.tsx` (Media Session), `src/components/audio/DockedPlayer.tsx` (render the sheet), `src/app/media/page.tsx` (Continue listening row first)

**Interfaces:**
- Consumes: `useAudioPlayer`, `ProgressSlider`, `AudioCover` (Task 5); `inProgressIds`, `minutesLeft`, `nextRate` (Task 5); `Rail` (Task 4)

- [ ] **Step 1: Build `NowPlayingSheet`**

- **Opening:** shown when `expanded` is true. It is a `z-[80]` dialog that slides up from the bottom (`yPercent: 100 → 0`, 0.5s, `expo.out`), or simply appears under reduced motion.
- **Contents:**
  - `AudioCover size="hero"`, the title and the artist
  - `ProgressSlider`, with the elapsed time and the time left
  - back 15 (`aria-label="Back 15 seconds"`), play/pause, forward 15
  - a rate button showing `1×`, `1.25×`, … (`aria-label="Playback speed {rate}×"`), calling `setRate(nextRate(rate))`
  - previous and next, disabled at the ends of the queue
  - a collapse ⌄ button
- **Closing:** Esc, the collapse button, or a downward drag of more than 80px on the handle.
- Focus trap, scroll lock and restoring focus to the expand button follow the Global Constraints.

- [ ] **Step 2: Add the Media Session to the provider**

- When `track` changes, set `navigator.mediaSession.metadata` to `new MediaMetadata({ title, artist: mediaContent.artist, artwork: [{ src: "/favicon.ico", sizes: "48x48" }] })`.
- Register handlers for `play`, `pause`, `seekbackward`, `seekforward`, `seekto`, `previoustrack` and `nexttrack`.
- Guard everything with `"mediaSession" in navigator`.

- [ ] **Step 3: Build `ContinueListening`**

- A client component that renders `null` until mounted, then reads `progress`.
- For each id in `inProgressIds(progress)` that is in `tracks`, it renders a card: cover, red progress bar (`position / duration`), title and `{minutesLeft} min left`. The card resumes that track.
- It renders `null` when there are no such tracks.
- It uses `Rail` with the title `mediaContent.rails.continue` and goes first among the rows on `media/page.tsx`.

- [ ] **Step 4: Check it in the browser**

Expected:
- **Continue listening:** set progress with `localStorage.setItem("revstella:audio:v1", JSON.stringify({ last: "grace-for-every-season", tracks: { "grace-for-every-season": { position: 600, duration: 3060, updatedAt: 1 } } }))` and reload. The row appears showing "41 min left".
- **The sheet:** expand opens it. The speed button cycles through 1×, 1.25×, 1.5×, 2× and back to 1×, and `audio.playbackRate` matches. Esc closes it and focus returns to the expand button.
- **No JavaScript errors** when the Media Session is unavailable. Check in Firefox or by stubbing it.

- [ ] **Step 5: Run the checks and commit**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.
```bash
git add src/components/audio src/components/sections/media/ContinueListening.tsx src/app/media/page.tsx
git commit -m "feat(media): now-playing sheet, lock-screen controls and Continue listening"
```

---

### Task 7: Video players (theatre and Shorts viewer)

**Files:**
- Create:
  - `src/components/media/youtube-player.ts`
  - `src/components/media/VideoPlayerProvider.tsx`
  - `src/components/media/PlayVideoLink.tsx`
  - `src/components/media/Theater.tsx`
  - `src/components/media/ShortsViewer.tsx`
- Modify:
  - `src/lib/gsap.ts` (register and export `Flip` from `gsap/Flip`)
  - `src/lib/carousel.ts` and `src/lib/carousel.test.ts` (add `stepIndex`)
  - `MessageCard.tsx` and `ShortCard.tsx` (wrap in `PlayVideoLink`)
  - `src/app/media/page.tsx` (wrap the content in `VideoPlayerProvider`)

**Interfaces:**
- Produces, in `youtube-player.ts`:
  - `type PlayerHandle = { play(): void; pause(): void; mute(): void; unMute(): void; destroy(): void }`
  - `loadYouTubeApi(): Promise<void>`: a singleton; injects `https://www.youtube.com/iframe_api` once and chains any existing `window.onYouTubeIframeAPIReady`
  - `createPlayer(host: HTMLElement, opts: { videoId: string; muted: boolean; controls: boolean; start?: number; onPlaying?(): void; onEnded?(): void; onError?(code: number): void }): Promise<PlayerHandle>`
    - `host: "https://www.youtube-nocookie.com"`
    - `playerVars: { autoplay: 1, mute, controls, start, playsinline: 1, rel: 0, iv_load_policy: 3, disablekb: controls ? 0 : 1 }`
    - Declare the minimal `YT` types locally; don't add `@types`.
- Produces: `useVideoPlayer(): { openMessage(id: string, origin?: HTMLElement | null): void; openShort(id: string): void }`
- Produces: `VideoPlayerProvider({ messages: Video[]; shorts: Video[]; children })`
- Produces: `PlayVideoLink({ video: Video; className?: string; children })`
- Produces: `stepIndex(index: number, delta: number, length: number): number`, clamped to `0…length-1`
- Consumes: `useAudioPlayer().pause` (Task 5); `useSmoothScroll` (existing); `watchUrl` (Task 3)

- [ ] **Step 1: Write the failing test in `carousel.test.ts`**

```ts
expect(stepIndex(0, -1, 15)).toBe(0);
expect(stepIndex(14, 1, 15)).toBe(14);
expect(stepIndex(3, 1, 15)).toBe(4);
expect(stepIndex(0, 1, 0)).toBe(0);
```

- [ ] **Step 2: Run the test and confirm it fails**

Run: `npx vitest run src/lib/carousel.test.ts`
Expected: FAIL on `stepIndex`.

- [ ] **Step 3: Implement `stepIndex` and run the test**

Run: `npx vitest run src/lib/carousel.test.ts`
Expected: PASS.

- [ ] **Step 4: Build `youtube-player.ts`, `VideoPlayerProvider` and `PlayVideoLink`**

- **`PlayVideoLink`:** renders `<a href={watchUrl(video)}>`. On a plain left click (no meta, ctrl, shift or alt key, `button === 0`), it calls `preventDefault` and opens our player, passing `event.currentTarget` as the origin. Any other click is left to the browser.
- **Opening either dialog** calls `useAudioPlayer().pause()`.

- [ ] **Step 5: Build `Theater`**

- A `z-[80]` dialog on `bg-ink/95`.
- A 16:9 frame, `w-[min(1280px,92vw)]`.
- `createPlayer(frame, { videoId, muted: false, controls: true })`.
- Under it: the title (`AccentHeading` of `heading`, small), `formatDate`, and `Watch on YouTube ↗`.
- **Open:** GSAP `Flip.fit` from the origin's rectangle to the frame, 0.6s `expo.out`. Under reduced motion, fade in over 0.2s.
- **Close:** the reverse. If the origin is gone, fade instead.
- **Errors:** `onError` replaces the frame with a "Watch on YouTube ↗" button.
- Closing destroys the player.

- [ ] **Step 6: Build `ShortsViewer`**

- A `z-[80]` dialog.
- The Short itself: full screen below `md`; from `md`, a `h-[100svh] aspect-[9/16]` centred column with up and down arrow buttons (`aria-label` "Previous Short" and "Next Short") beside it.
- **Players:** only the current index gets `createPlayer(…, { muted: false, controls: true })`. The neighbours show their portrait `MediaImage`. On a step, destroy the old player and create the new one.
- **Stepping:**
  - ↑ and ↓ keys
  - the wheel, throttled to one step per 600 ms
  - a vertical touch swipe of more than 60px
  - all through `stepIndex`
- **Overlay:** the title, the views and "Watch on YouTube ↗".
- `aria-live="polite"` announces "Short {n} of {total}: {title}".

- [ ] **Step 7: Wire it up**

- Wrap the cards' contents in `PlayVideoLink`.
- In `media/page.tsx`, wrap everything below the `<h1>` in `<VideoPlayerProvider messages={…} shorts={…}>`.

- [ ] **Step 8: Check it in the browser at 1440px and 390px**

Expected:
1. Clicking a message card opens the theatre growing out of the card. The video plays and the URL is unchanged.
2. Esc closes it and focus is back on that card.
3. With audio playing, opening a video pauses the audio.
4. Cmd-click (or Ctrl-click) on a card opens `youtube.com/watch?v=…` in a new tab and our dialog does **not** open.
5. In the Shorts viewer, ↓ steps through the Shorts and stops at the last one. On a phone-sized screen, swiping works.
6. Open the theatre, then press browser Back to leave `/media`. On the page you land on, `document.body.style.overflow === ""` and the wheel scrolls the page.
7. Only one `iframe[src*="youtube-nocookie"]` exists at a time.
8. No console errors.

- [ ] **Step 9: Run the checks and commit**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.
```bash
git add src/components/media src/components/sections/media src/lib/gsap.ts src/lib/carousel.ts src/lib/carousel.test.ts src/app/media/page.tsx
git commit -m "feat(media): full-screen theatre and vertical Shorts viewer"
```

---

### Task 8: Spotlight carousel

**Files:**
- Create: `src/components/sections/media/Spotlight.tsx` (client)
- Modify: `src/app/media/page.tsx` (replace the placeholder `<div>`)

**Interfaces:**
- Consumes: `Video` and `MediaLibrary.spotlight` (Task 3); `MediaImage` (Task 4); `useVideoPlayer().openMessage` (Task 7); `wrapIndex` (existing); `mediaContent` and `channelLinks` (Task 3)
- Produces: `Spotlight({ slides: Video[] })`. Task 9 edits this file to add the preview to the active slide.

- [ ] **Step 1: Build the layout and the controls**

**Structure:**
- `<section aria-roledescription="carousel" aria-label="Featured messages">`.
- Each slide is `role="group" aria-roledescription="slide" aria-label="{n} of {total}"`, with radius 18px and a 16:9 aspect ratio capped at `max-h-[72vh]`.
- The current slide is 72% of the container width from `lg`, and the full width minus the gutters below that. Neighbours are positioned on either side, scaled 0.92, with `opacity-35`, `aria-hidden` and `inert`.

**Slide content:**
- `MediaImage` of `frame` (`priority` for the first).
- A bottom gradient.
- The label `{index === 0 ? labels.latest : labels.message} · {formatDate}`, in uppercase spaced letters.
- `AccentHeading as="h2"` of `heading` with `className="text-[clamp(2.25rem,5vw,3.75rem)]"`, the accent in `text-accent`.
- **▶ Watch now**: a paper-coloured pill button calling `openMessage(video.id, slideEl)`.

**Controls:**
- Glass arrows: "Previous message" and "Next message".
- One dash button per slide: `aria-label="Show slide {n} of {total}: {title}"`, `aria-current` on the active one.
- A pause/play button: `aria-label` "Pause slideshow"/"Play slideshow".
- ← and → while focus is inside the section.
- Pointer drag: a horizontal swipe of more than 50px steps, and a click that follows a drag is ignored.
- All steps go through `wrapIndex`.
- **When `slides.length < 2`, render no arrows, dashes or pause button.**

**Timer:**
- The active dash fills with a CSS `@keyframes` animation over `8000ms`, and its `animationend` advances the slide.
- `animation-play-state: paused` while:
  - the pointer is over the section or focus is inside it;
  - the section is out of view (IntersectionObserver, threshold 0.25);
  - `document.hidden` is true;
  - the visitor has paused it.
- Under reduced motion there is no animation and no auto-advance.

**Transitions:**
- On change, GSAP animates the track: xPercent, scale and opacity over 0.8s, `expo.out`, with `overwrite: "auto"` so rapid clicks don't pile up.
- Under reduced motion, cross-fade over 0.3s.

**No slides:** a single slide on an `ink` background with a red radial glow, `AccentHeading` of `mediaContent.fallback.heading`, and a pill linking to `channelLinks.channel` labelled `{fallback.cta} ↗`.

- [ ] **Step 2: Put it in the page**

Replace the placeholder `<div>` in `media/page.tsx` with `<Spotlight slides={library.spotlight} />`, inside `VideoPlayerProvider`.

- [ ] **Step 3: Check it in the browser**

Expected:
1. At 1440px, the active slide shows "LATEST MESSAGE · 20 NOV 2026" and "WHAT DO YOU WANT IN YOUR *marriage?*", with neighbours peeking.
2. After 8 s it advances, and the dash fills while it waits.
3. Hovering pauses it, and so does the pause button.
4. The arrows, dashes, ← → and a drag each change the slide.
5. Watch now opens the theatre.
6. Under emulated `prefers-reduced-motion: reduce`, nothing auto-advances and slides cross-fade.
7. **One message:** temporarily set `videoOverrides` to hide four of the five messages. The spotlight shows one slide and no controls. Revert the edit before committing.
8. **No messages:** temporarily make `getMediaLibrary` return `messages: null`. The fallback slide renders. Revert.
9. At 390px the slide is full width and swipes. `scrollWidth <= innerWidth`.

- [ ] **Step 4: Run the checks and commit**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass. `git diff src/content/media.ts src/lib/media.ts` shows no leftover test edits.
```bash
git add src/components/sections/media/Spotlight.tsx src/app/media/page.tsx
git commit -m "feat(media): Apple TV-style spotlight carousel"
```

---

### Task 9: Spotlight muted preview

**Files:**
- Create: `src/components/sections/media/SpotlightPreview.tsx` (client)
- Modify: `src/components/sections/media/Spotlight.tsx`

**Interfaces:**
- Consumes: `createPlayer` (Task 7); `useAudioPlayer().pause` (Task 5); `Spotlight` (Task 8)
- Produces: `SpotlightPreview({ video: Video; active: boolean; paused: boolean; muted: boolean; onEnded(): void })`

- [ ] **Step 1: Build `SpotlightPreview`**

- **When it runs:** only when `active` is true and all of these hold:
  - `matchMedia(DESKTOP).matches`
  - `matchMedia(MOTION_OK).matches`
  - `navigator.connection?.saveData` is not true
- **Loading:** after 2000 ms, `createPlayer(host, { videoId, muted: true, controls: false, start: video.previewStart, onPlaying, onEnded })`.
- **Framing:** the host is absolutely positioned, `pointer-events-none`, and scaled to cover the 16:9 slide plus 20% (`scale-[1.2]`) so YouTube's own interface is cropped out. It is `opacity-0` until `onPlaying`, then fades in over 0.8s.
- **Ending:** after 20 s of playback, or on `onEnded`, call `onEnded()`.
- **Pausing and sound:** `paused` pauses and resumes the player. `muted` false calls `unMute()`.
- **Cleanup:** destroy the player when the slide stops being active and on unmount.
- **Errors:** if the player errors, stay on the still frame and leave the timer to advance.

- [ ] **Step 2: Wire it into `Spotlight`**

- Render the preview in the active slide.
- When a preview is allowed, the active dash animation runs `22000ms` (2000 + 20000) instead of 8000. `onEnded` advances the slide.
- Add the sound button to the slide: a glass circle with `aria-label` "Turn preview sound on"/"off" and `aria-pressed`. It is shown only while a preview is playing. Turning sound on calls `useAudioPlayer().pause()`. The mute state carries over to the next slide.

- [ ] **Step 3: Check it in the browser at 1440px**

Expected:
1. About 2 s after load, the still fades into the muted video and no YouTube controls are visible.
2. After about 20 s it moves to slide 2 and slide 2's preview starts.
3. The sound button unmutes the preview, and pauses the docked audio if it's playing.
4. At 390px there is no iframe at all.
5. With reduced motion there is no iframe.
6. When the spotlight is scrolled out of view, the preview pauses.
7. At most one `youtube-nocookie` iframe exists at any time, including while the theatre is open from the spotlight.

- [ ] **Step 4: Run the checks and commit**

Run: `npm test && npm run typecheck && npm run lint`
Expected: all pass.
```bash
git add src/components/sections/media/SpotlightPreview.tsx src/components/sections/media/Spotlight.tsx
git commit -m "feat(media): muted video preview in the spotlight"
```

---

### Task 10: Final verification

**Files:** only what the checks below show needs fixing.

- [ ] **Step 1: Full checks and a production build**

Run: `npm test && npm run typecheck && npm run lint && npm run build`
Expected: all pass. The build output lists `/media` as prerendered with a revalidate time from `cacheLife("hours")` (not as fully dynamic), and shows no prerender errors.

- [ ] **Step 2: Browser pass at 390, 768, 1280 and 1440px on `/media`, `/` and `/about`**

Expected:
- No console errors.
- No sideways scrolling.
- The dock never covers the footer's last line, thanks to its spacer.
- Text on images is readable.

- [ ] **Step 3: Reduced-motion pass**

Emulate `prefers-reduced-motion: reduce`.
Expected: no previews, no auto-advance, no equaliser animation, dialogs fade, and all content is visible.

- [ ] **Step 4: Keyboard-only pass**

Expected:
- Tab reaches the carousel controls, both rows' arrows, every card, the dock and the sheet.
- Focus is visible everywhere.
- Each dialog traps focus and returns it on close.

- [ ] **Step 5: Commit any fixes**

```bash
git add <fixed files>
git commit -m "fix(media): final verification fixes"
```
