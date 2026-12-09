import { XMLParser } from "fast-xml-parser";
import { cacheLife, cacheTag } from "next/cache";
import { CHANNEL_ID } from "@/content/media";

export type FeedKind = "messages" | "shorts";
export type FeedEntry = { id: string; title: string; publishedAt: string; views: number };

/** YouTube's per-type uploads playlists: UULF holds long-form videos, UUSH holds Shorts. */
const PLAYLIST_PREFIX: Record<FeedKind, string> = { messages: "UULF", shorts: "UUSH" };

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  parseTagValue: false,
  isArray: (name) => name === "entry",
});

type RawEntry = {
  "yt:videoId": string;
  title: string;
  published: string;
  "media:group"?: { "media:community"?: { "media:statistics"?: { "@_views"?: string } } };
};

/** YouTube's feeds fail now and then (often a 503 for a few minutes): try three times. */
const ATTEMPTS = 3;
const RETRY_DELAYS_MS = [500, 1500];

/**
 * The feed's XML. A server error (5xx), a 429 or a network failure is retried, with a short
 * pause; anything else (a 404, say) won't fix itself and throws straight away.
 */
export async function fetchFeedText(
  url: string,
  deps: { fetch?: typeof fetch; wait?: (ms: number) => Promise<void> } = {},
): Promise<string> {
  const doFetch = deps.fetch ?? fetch;
  const wait = deps.wait ?? ((ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms)));
  let failure: unknown;
  for (let attempt = 0; attempt < ATTEMPTS; attempt++) {
    if (attempt > 0) await wait(RETRY_DELAYS_MS[attempt - 1]);
    try {
      const res = await doFetch(url);
      if (res.ok) return await res.text();
      failure = new Error(`HTTP ${res.status}`);
      if (res.status < 500 && res.status !== 429) break;
    } catch (error) {
      failure = error;
    }
  }
  throw failure;
}

export function feedUrl(kind: FeedKind, channelId: string): string {
  return `https://www.youtube.com/feeds/videos.xml?playlist_id=${PLAYLIST_PREFIX[kind]}${channelId.slice(2)}`;
}

/** The entries of a YouTube Atom feed. Throws when the document is not a feed. */
export function parseFeed(xml: string): FeedEntry[] {
  const parsed = parser.parse(xml) as { feed?: { entry?: RawEntry[] } | string };
  if (parsed.feed === undefined) throw new Error("Not a YouTube feed");
  const entries = typeof parsed.feed === "object" ? (parsed.feed.entry ?? []) : [];
  return entries.map((entry) => ({
    id: String(entry["yt:videoId"]),
    title: String(entry.title),
    publishedAt: String(entry.published),
    views: Number(entry["media:group"]?.["media:community"]?.["media:statistics"]?.["@_views"] ?? 0) || 0,
  }));
}

/**
 * One of the channel's feeds, cached for hours. When it still fails after the retries, the
 * failure is cached for minutes only and returns null (the page then shows the saved snapshot),
 * so YouTube is asked again soon instead of an hour later.
 */
export async function getChannelFeed(kind: FeedKind): Promise<FeedEntry[] | null> {
  "use cache";
  cacheTag("youtube");
  try {
    const entries = parseFeed(await fetchFeedText(feedUrl(kind, CHANNEL_ID)));
    cacheLife("hours");
    return entries;
  } catch (error) {
    console.error(`YouTube feed ${kind}:`, error);
    cacheLife("minutes");
    return null;
  }
}
