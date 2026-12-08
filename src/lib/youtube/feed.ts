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
 * One of the channel's feeds, cached for hours. Any failure is cached for minutes only and
 * returns null, so a bad fetch is retried soon instead of being kept for an hour.
 */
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
