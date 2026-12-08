const HOST = "https://i.ytimg.com/vi";
const FALLBACK = "hqdefault.jpg";

export type YouTubeImageVariant = "thumb" | "short" | 1 | 2 | 3;

const FILES: Record<YouTubeImageVariant, string> = {
  thumb: "maxresdefault.jpg",
  short: "oar2.jpg",
  1: "maxres1.jpg",
  2: "maxres2.jpg",
  3: "maxres3.jpg",
};

/** The URL of one of YouTube's images for a video: its designed thumbnail, Short cover or a clean frame. */
export function youtubeImage(id: string, variant: YouTubeImageVariant): string {
  return `${HOST}/${id}/${FILES[variant]}`;
}

/** The smaller image to try when a YouTube image fails to load, or null when there is none. */
export function fallbackFor(src: string): string | null {
  if (!src.startsWith(`${HOST}/`) || src.endsWith(`/${FALLBACK}`)) return null;
  return src.replace(/[^/]+$/, FALLBACK);
}
