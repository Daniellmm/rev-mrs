"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPlayer, type PlayerHandle } from "@/components/media/youtube-player";
import type { Video } from "@/content/types";
import { DESKTOP, MOTION_OK } from "@/lib/motion";

/** How long a slide shows its still before the preview loads. */
export const PREVIEW_DELAY_MS = 2000;
/** How long a preview plays before the spotlight moves on. */
export const PREVIEW_MS = 20000;

const QUERIES = [DESKTOP, MOTION_OK];

function subscribe(onChange: () => void): () => void {
  const lists = QUERIES.map((query) => window.matchMedia(query));
  lists.forEach((list) => list.addEventListener("change", onChange));
  return () => lists.forEach((list) => list.removeEventListener("change", onChange));
}

function previewAllowed(): boolean {
  const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
  return QUERIES.every((query) => window.matchMedia(query).matches) && connection?.saveData !== true;
}

/**
 * Whether muted previews run here: large screens, motion allowed, and no data saver. False in
 * the server HTML and during hydration.
 */
export function usePreviewAllowed(): boolean {
  return useSyncExternalStore(subscribe, previewAllowed, () => false);
}

/**
 * A muted YouTube preview behind the active spotlight slide. It loads 2 s after the slide
 * becomes active, starts at the video's previewStart, stays invisible until it is actually
 * playing (it fades back to the still while paused), and is scaled past the slide's edges so
 * none of YouTube's interface shows. After 20 s of playback (or when the video ends) it calls
 * onEnded. If it fails, the still stays.
 */
export function SpotlightPreview({
  video,
  active,
  paused,
  muted,
  onEnded,
  onPlayingChange,
}: {
  video: Video;
  active: boolean;
  paused: boolean;
  muted: boolean;
  onEnded(): void;
  onPlayingChange?(playing: boolean): void;
}) {
  const allowed = usePreviewAllowed();
  const run = active && allowed;
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<PlayerHandle | null>(null);
  const remaining = useRef(PREVIEW_MS);
  /**
   * Whether the player is muted. It starts muted, and is only ever told to change: calling
   * mute() on a muted player makes YouTube switch on its auto-generated captions.
   */
  const playerMuted = useRef(true);
  /** Set once this run has told the spotlight it is over, so it never does so twice. */
  const ended = useRef(false);
  const latest = useRef({ muted, onEnded, onPlayingChange });
  const [ready, setReady] = useState(false);
  const [playing, setPlaying] = useState(false);
  const visible = run && playing;

  useEffect(() => {
    latest.current = { muted, onEnded, onPlayingChange };
  });

  function finish() {
    if (ended.current) return;
    ended.current = true;
    latest.current.onEnded();
  }

  useEffect(() => {
    const host = hostRef.current;
    if (!run || !host) return;
    const controller = new AbortController();
    remaining.current = PREVIEW_MS;
    ended.current = false;
    playerMuted.current = true;
    const timer = window.setTimeout(() => {
      createPlayer(host, {
        videoId: video.id,
        muted: true,
        controls: false,
        start: video.previewStart,
        signal: controller.signal,
        onPlaying: () => {
          if (!latest.current.muted && playerMuted.current && handleRef.current) {
            handleRef.current.unMute();
            playerMuted.current = false;
          }
          setPlaying(true);
        },
        // Back to the still while paused: a paused embed shows YouTube's title and logo.
        onPaused: () => setPlaying(false),
        onEnded: () => {
          setPlaying(false);
          finish();
        },
        // Stay on the still; the slide's own timer moves on.
        onError: () => {
          controller.abort();
          handleRef.current = null;
          setPlaying(false);
        },
      })
        .then((handle) => {
          handleRef.current = handle;
          setReady(true);
        })
        .catch(() => {});
    }, PREVIEW_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
      handleRef.current?.destroy();
      handleRef.current = null;
      setReady(false);
      setPlaying(false);
    };
  }, [run, video.id, video.previewStart]);

  // Pause and resume with the spotlight.
  useEffect(() => {
    const handle = handleRef.current;
    if (!ready || !handle) return;
    if (paused) handle.pause();
    else handle.play();
  }, [ready, paused]);

  useEffect(() => {
    const handle = handleRef.current;
    if (!ready || !handle || playerMuted.current === muted) return;
    if (muted) handle.mute();
    else handle.unMute();
    playerMuted.current = muted;
  }, [ready, muted]);

  // Count 20 s of playback, stopping the clock while paused.
  useEffect(() => {
    if (!visible || paused || ended.current) return;
    const started = performance.now();
    const timer = window.setTimeout(finish, remaining.current);
    return () => {
      window.clearTimeout(timer);
      remaining.current = Math.max(remaining.current - (performance.now() - started), 0);
    };
  }, [visible, paused]);

  useEffect(() => {
    latest.current.onPlayingChange?.(visible);
  }, [visible]);

  if (!allowed) return null;

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      // Decoration only: keeps YouTube's iframe out of the tab order and the accessibility tree.
      inert
      className={`pointer-events-none absolute inset-0 scale-[1.2] transition-opacity duration-[800ms] ${visible ? "opacity-100" : "opacity-0"}`}
    />
  );
}
