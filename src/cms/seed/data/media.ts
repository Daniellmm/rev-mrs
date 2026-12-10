// AUDIO IS PLACEHOLDER CONTENT: replace when the hosting is decided (spec §9).
import type { AudioMessage, RichHeading, VideoOverride } from "@/content/types";

type MediaPageContent = {
  title: string;
  description: string;
  fallbackHeading: RichHeading;
  subscribe: { heading: RichHeading; text: string };
};

/** The Media page's own words; the interface words are `mediaContent` in `@/content/ui`. */
export const mediaPage: MediaPageContent = {
  title: "Messages and media",
  description: "Watch Rev. Stella's messages and Shorts, and listen to her audio teachings, all in one place.",
  fallbackHeading: [{ text: "Watch Rev. Stella on " }, { text: "YouTube", accent: true }],
  subscribe: {
    heading: [{ text: "Never miss a " }, { text: "message", accent: true }],
    text: "Subscribe to Rev. Stella's channel to hear each new message as soon as it's out.",
  },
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
