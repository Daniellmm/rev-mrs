"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useAudioPlayer } from "@/components/audio/AudioPlayerProvider";
import type { Video } from "@/content/types";
import { ShortsViewer } from "./ShortsViewer";
import { Theater } from "./Theater";

type VideoPlayer = {
  openMessage(id: string, origin?: HTMLElement | null): void;
  openShort(id: string, origin?: HTMLElement | null): void;
  /** True while the theatre or the Shorts viewer is open. */
  isOpen: boolean;
};

type Open =
  | { kind: "message"; video: Video; origin: HTMLElement | null }
  | { kind: "short"; index: number };

/** The element that has focus now, to give it back when the dialog closes. */
function focused(): HTMLElement | null {
  return document.activeElement instanceof HTMLElement ? document.activeElement : null;
}

const VideoPlayerContext = createContext<VideoPlayer | null>(null);

export function useVideoPlayer(): VideoPlayer {
  const player = useContext(VideoPlayerContext);
  if (!player) throw new Error("useVideoPlayer must be used inside VideoPlayerProvider");
  return player;
}

/**
 * Opens the theatre (full messages) or the Shorts viewer from any card on the page. Opening
 * either pauses the docked audio, which then stays paused. On close, focus goes back to what
 * opened it.
 */
export function VideoPlayerProvider({
  messages,
  shorts,
  children,
}: {
  messages: Video[];
  shorts: Video[];
  children: ReactNode;
}) {
  const { pause } = useAudioPlayer();
  const [open, setOpen] = useState<Open | null>(null);
  const returnFocus = useRef<HTMLElement | null>(null);

  const openMessage = useCallback(
    (id: string, origin?: HTMLElement | null) => {
      const video = messages.find((v) => v.id === id);
      if (!video) return;
      returnFocus.current = origin ?? focused();
      pause();
      setOpen({ kind: "message", video, origin: origin ?? null });
    },
    [messages, pause],
  );

  const openShort = useCallback(
    (id: string, origin?: HTMLElement | null) => {
      const index = shorts.findIndex((v) => v.id === id);
      if (index === -1) return;
      returnFocus.current = origin ?? focused();
      pause();
      setOpen({ kind: "short", index });
    },
    [shorts, pause],
  );

  const close = useCallback(() => setOpen(null), []);

  // Leaving the page keeps it alive but hidden (React Activity, for Back/Forward), which runs
  // effect cleanups. Close any player then, so coming back doesn't start a video by itself.
  useEffect(() => () => setOpen(null), []);

  // After the dialog has unmounted (and let go of focus), return focus to its opener.
  useEffect(() => {
    if (open || !returnFocus.current) return;
    if (returnFocus.current.isConnected) returnFocus.current.focus({ preventScroll: true });
    returnFocus.current = null;
  }, [open]);

  const isOpen = open !== null;
  const value = useMemo(() => ({ openMessage, openShort, isOpen }), [openMessage, openShort, isOpen]);

  return (
    <VideoPlayerContext.Provider value={value}>
      {children}
      {open?.kind === "message" && <Theater video={open.video} origin={open.origin} onClose={close} />}
      {open?.kind === "short" && <ShortsViewer shorts={shorts} startIndex={open.index} onClose={close} />}
    </VideoPlayerContext.Provider>
  );
}
