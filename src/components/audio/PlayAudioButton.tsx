"use client";

import type { ReactNode } from "react";
import type { AudioMessage } from "@/content/types";
import { useAudioPlayer } from "./AudioPlayerProvider";

/** Plays a track in the docked player (or pauses it when it is the one playing). */
export function PlayAudioButton({
  track,
  queue,
  children,
  className = "",
}: {
  track: AudioMessage;
  queue: AudioMessage[];
  children: ReactNode;
  className?: string;
}) {
  const player = useAudioPlayer();
  const isCurrent = player.track?.id === track.id;
  const isPlaying = isCurrent && player.playing;

  return (
    <button
      type="button"
      aria-label={`${isPlaying ? "Pause" : "Play"} ${track.title}`}
      onClick={() => (isCurrent ? player.toggle() : player.play(track, queue))}
      className={`group block w-full text-left ${className}`}
    >
      {children}
      {isPlaying && (
        <span aria-hidden="true" className="absolute right-3 top-3 flex h-5 items-end gap-0.75">
          <span className="eq-bar h-full w-0.75 rounded-full bg-paper shadow-[0_0_6px_rgba(0,0,0,0.6)]" />
          <span className="eq-bar h-full w-0.75 rounded-full bg-paper shadow-[0_0_6px_rgba(0,0,0,0.6)]" />
          <span className="eq-bar h-full w-0.75 rounded-full bg-paper shadow-[0_0_6px_rgba(0,0,0,0.6)]" />
        </span>
      )}
    </button>
  );
}
