import type { Video } from "@/content/types";

/**
 * The video's page on YouTube. Kept apart from lib/media (which reads the feeds on the server)
 * so client components can import it.
 */
export function watchUrl(video: Pick<Video, "id" | "kind">): string {
  return video.kind === "short"
    ? `https://www.youtube.com/shorts/${video.id}`
    : `https://www.youtube.com/watch?v=${video.id}`;
}
