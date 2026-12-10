import { youtubeSnapshot } from "@/content/youtube-snapshot";
import type { AudioMessage, ImageAsset, MediaLibrary, Video, VideoKind, VideoOverride } from "@/content/types";
import { getAudioMessages, getVideoOverrides } from "./content";
import { type FeedEntry, getChannelFeed } from "./youtube/feed";
import { youtubeImage } from "./youtube/images";
import { cleanTitle, toHeading } from "./youtube/titles";

const SPOTLIGHT_SIZE = 5;
const DEFAULT_FRAME = 2;
const DEFAULT_PREVIEW_START = 30;

function toVideo(entry: FeedEntry, kind: VideoKind, edit: VideoOverride = {}): Video {
  const title = edit.title ?? cleanTitle(entry.title);
  const frameChoice = edit.frame ?? DEFAULT_FRAME;
  const frame: ImageAsset =
    typeof frameChoice === "number"
      ? { src: youtubeImage(entry.id, frameChoice), alt: `A still from "${title}"` }
      : frameChoice;
  return {
    id: entry.id,
    kind,
    title,
    heading: edit.heading ?? toHeading(title),
    publishedAt: entry.publishedAt,
    views: entry.views,
    thumbnail: youtubeImage(entry.id, kind === "short" ? "short" : "thumb"),
    frame,
    previewStart: edit.previewStart ?? DEFAULT_PREVIEW_START,
    ...(edit.summary ? { summary: edit.summary } : {}),
  };
}

function toVideos(entries: FeedEntry[] | null, kind: VideoKind, overrides: Record<string, VideoOverride>): Video[] {
  return (entries ?? [])
    .filter((entry) => !overrides[entry.id]?.hidden)
    .map((entry) => toVideo(entry, kind, overrides[entry.id]))
    .sort((a, b) => Date.parse(b.publishedAt) - Date.parse(a.publishedAt));
}

type Feeds = { messages: FeedEntry[] | null; shorts: FeedEntry[] | null };

/**
 * Combines the feeds (null when one failed), the edits for individual videos and the audio. A
 * failed feed is replaced by the saved snapshot, when one is given.
 */
export function buildLibrary(
  feeds: Feeds,
  overrides: Record<string, VideoOverride>,
  audio: AudioMessage[],
  snapshot?: { messages: FeedEntry[]; shorts: FeedEntry[] },
): MediaLibrary {
  const messages = toVideos(feeds.messages ?? snapshot?.messages ?? null, "message", overrides);
  return {
    spotlight: messages.slice(0, SPOTLIGHT_SIZE),
    messages,
    shorts: toVideos(feeds.shorts ?? snapshot?.shorts ?? null, "short", overrides),
    audio,
  };
}

/** Everything the Media page shows. The one place to change when a source changes. */
export async function getMediaLibrary(): Promise<MediaLibrary> {
  const [messages, shorts, overrides, audio] = await Promise.all([
    getChannelFeed("messages"),
    getChannelFeed("shorts"),
    getVideoOverrides(),
    getAudioMessages(),
  ]);
  return buildLibrary({ messages, shorts }, overrides, audio, youtubeSnapshot);
}

/** The site's audio player reads these on every page. */
export { getAudioMessages };

export { watchUrl } from "./youtube/links";
