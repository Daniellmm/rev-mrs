"use client";

import type { MouseEvent, ReactNode } from "react";
import type { Video } from "@/content/types";
import { watchUrl } from "@/lib/youtube/links";
import { useVideoPlayer } from "./VideoPlayerProvider";

/**
 * A real link to the video on YouTube. A plain left click opens our player instead; a click
 * with a modifier key, or a middle click, is left to the browser (new tab, new window…).
 */
export function PlayVideoLink({
  video,
  className = "",
  children,
}: {
  video: Video;
  className?: string;
  children: ReactNode;
}) {
  const player = useVideoPlayer();

  const onClick = (event: MouseEvent<HTMLAnchorElement>) => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (video.kind === "short") player.openShort(video.id, event.currentTarget);
    else player.openMessage(video.id, event.currentTarget);
  };

  return (
    <a href={watchUrl(video)} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
