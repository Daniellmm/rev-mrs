// Channel details are real. AUDIO IS PLACEHOLDER CONTENT: replace when the hosting is decided (spec §9).
import type { AudioMessage, RichHeading, VideoOverride } from "./types";

/** Rev. Stella's YouTube channel (@stellaajetomobi). */
export const CHANNEL_ID = "UCIhgk8t2GEJO2vhFm7uYt9g";

const CHANNEL = "https://www.youtube.com/@stellaajetomobi";

export const channelLinks = {
  channel: CHANNEL,
  videos: `${CHANNEL}/videos`,
  shorts: `${CHANNEL}/shorts`,
  subscribe: `${CHANNEL}?sub_confirmation=1`,
};

export const mediaContent = {
  title: "Messages and media",
  description: "Watch Rev. Stella's messages and Shorts, and listen to her audio teachings, all in one place.",
  labels: { latest: "LATEST MESSAGE", message: "MESSAGE" },
  rails: { continue: "Continue listening", messages: "Messages", shorts: "Shorts", listen: "Listen" },
  seeAll: "See all on YouTube",
  watch: "Watch on YouTube",
  fallback: {
    heading: [{ text: "Watch Rev. Stella on " }, { text: "YouTube", accent: true }] satisfies RichHeading,
    cta: "Open the channel",
  },
  subscribe: {
    heading: [{ text: "Never miss a " }, { text: "message", accent: true }] satisfies RichHeading,
    text: "Subscribe to Rev. Stella's channel to hear each new message as soon as it's out.",
    cta: "Subscribe on YouTube",
  },
  audioError: "This message couldn't be played",
  artist: "Rev. Stella Ajetomobi",
};

/**
 * Optional edits for individual videos, keyed by YouTube ID: a better frame or image for the
 * spotlight, a summary, a cleaner title, which words take the accent, where the preview starts,
 * or `hidden: true`. Example: `mKO4UDsEkzI: { frame: 3, previewStart: 120 }`.
 */
export const videoOverrides: Record<string, VideoOverride> = {};

const placeholder = (id: string) => `/audio/placeholders/${id}.m4a`;

export const audioMessages: AudioMessage[] = [
  {
    id: "walking-in-divine-purpose",
    title: "Walking in divine purpose",
    heading: [{ text: "Walking in " }, { text: "divine purpose", accent: true }],
    recordedAt: "2026-10-12T10:00:00+01:00",
    duration: 2520,
    src: placeholder("walking-in-divine-purpose"),
    cover: "ember",
    placeholder: true,
  },
  {
    id: "the-power-of-a-praying-woman",
    title: "The power of a praying woman",
    heading: [{ text: "The power of a " }, { text: "praying woman", accent: true }],
    recordedAt: "2026-09-21T10:00:00+01:00",
    duration: 2280,
    src: placeholder("the-power-of-a-praying-woman"),
    cover: "paper",
    placeholder: true,
  },
  {
    id: "grace-for-every-season",
    title: "Grace for every season",
    heading: [{ text: "Grace for " }, { text: "every season", accent: true }],
    recordedAt: "2026-08-03T10:00:00+01:00",
    duration: 3060,
    src: placeholder("grace-for-every-season"),
    cover: "graphite",
    placeholder: true,
  },
  {
    id: "back-to-bethel-session-1",
    title: "Back to Bethel, session 1",
    heading: [{ text: "Back to " }, { text: "Bethel", accent: true }],
    recordedAt: "2026-07-18T18:00:00+01:00",
    duration: 3840,
    src: placeholder("back-to-bethel-session-1"),
    cover: "flare",
    placeholder: true,
  },
  {
    id: "understanding-the-times",
    title: "Understanding the times",
    heading: [{ text: "Understanding " }, { text: "the times", accent: true }],
    recordedAt: "2026-06-08T10:00:00+01:00",
    duration: 2820,
    src: placeholder("understanding-the-times"),
    cover: "linen",
    placeholder: true,
  },
];
