"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { mediaContent } from "@/content/media";
import type { AudioMessage } from "@/content/types";
import { type ProgressStore, isInProgress } from "@/lib/audio-progress";
import { forgetLastTrack, getServerSnapshot, getSnapshot, recordPosition, subscribe } from "./progress-store";

const SAVE_EVERY_MS = 5000;
/** Seeking stops this far short of the end, so a seek never counts as finishing. */
const END_PAD = 0.25;
/** Seconds a lock-screen skip moves when the browser does not say. */
const MEDIA_SESSION_SKIP = 15;

export type AudioPlayer = {
  tracks: AudioMessage[];
  track: AudioMessage | null;
  queue: AudioMessage[];
  playing: boolean;
  position: number;
  duration: number;
  rate: number;
  error: boolean;
  expanded: boolean;
  progress: ProgressStore;
  play(track: AudioMessage, queue?: AudioMessage[]): void;
  pause(): void;
  toggle(): void;
  seek(seconds: number): void;
  skip(delta: number): void;
  setRate(rate: number): void;
  next(): void;
  prev(): void;
  close(): void;
  setExpanded(open: boolean): void;
};

const AudioPlayerContext = createContext<AudioPlayer | null>(null);

export function useAudioPlayer(): AudioPlayer {
  const player = useContext(AudioPlayerContext);
  if (!player) throw new Error("useAudioPlayer must be used inside AudioPlayerProvider");
  return player;
}

/** The track saved as "last", unless it was finished or is no longer in the catalogue. */
function restorable(progress: ProgressStore, tracks: AudioMessage[]): AudioMessage | null {
  const last = progress.last ? tracks.find((t) => t.id === progress.last) : undefined;
  const entry = last ? progress.tracks[last.id] : undefined;
  return last && entry && entry.duration - entry.position > 1 ? last : null;
}

/**
 * Owns the site's single <audio> element. It lives in the root layout (not the template,
 * which remounts on every navigation), so a message keeps playing from page to page.
 */
export function AudioPlayerProvider({ tracks, children }: { tracks: AudioMessage[]; children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const progress = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  /** undefined until the visitor picks or closes something: until then the saved track is shown. */
  const [chosen, setChosen] = useState<AudioMessage | null | undefined>(undefined);
  const [queue, setQueue] = useState<AudioMessage[]>(tracks);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const [rate, setRateState] = useState(1);
  const [error, setError] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const track = chosen === undefined ? restorable(progress, tracks) : chosen;
  const trackRef = useRef<AudioMessage | null>(track);
  const startAt = useRef<number | null>(null);
  const autoplay = useRef(false);

  // Keep the element's source in step with the current track.
  useEffect(() => {
    const audio = audioRef.current;
    trackRef.current = track;
    if (!audio) return;
    if (!track) {
      if (audio.dataset.track) {
        delete audio.dataset.track;
        audio.removeAttribute("src");
        audio.load();
      }
      return;
    }
    if (audio.dataset.track === track.id) return;
    if (startAt.current === null) {
      const entry = getSnapshot().tracks[track.id];
      startAt.current = entry ? entry.position : 0;
    }
    audio.dataset.track = track.id;
    audio.src = track.src;
    audio.defaultPlaybackRate = audio.playbackRate;
    audio.load();
    if (autoplay.current) {
      autoplay.current = false;
      audio.play().catch(() => setPlaying(false));
    }
  }, [track]);

  /** Records where the current track is, when its length is known. */
  const save = useCallback(() => {
    const audio = audioRef.current;
    const current = trackRef.current;
    if (!audio || !current || audio.dataset.track !== current.id) return;
    if (!Number.isFinite(audio.duration) || audio.duration <= 0) return;
    recordPosition(current.id, audio.currentTime, audio.duration);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(save, SAVE_EVERY_MS);
    return () => window.clearInterval(timer);
  }, [playing, save]);

  useEffect(() => {
    window.addEventListener("pagehide", save);
    return () => window.removeEventListener("pagehide", save);
  }, [save]);

  const play = useCallback(
    (next: AudioMessage, nextQueue?: AudioMessage[]) => {
      const audio = audioRef.current;
      if (!audio) return;
      if (nextQueue) setQueue(nextQueue);
      if (trackRef.current?.id === next.id && audio.dataset.track === next.id) {
        audio.play().catch(() => setPlaying(false));
        return;
      }
      save();
      const entry = getSnapshot().tracks[next.id];
      startAt.current = entry && isInProgress(entry) ? entry.position : 0;
      autoplay.current = true;
      setError(false);
      setPosition(startAt.current);
      setDuration(0);
      setChosen(next);
    },
    [save],
  );

  const pause = useCallback(() => audioRef.current?.pause(), []);

  const toggle = useCallback(() => {
    const audio = audioRef.current;
    if (!audio || !audio.dataset.track) return;
    if (audio.paused) audio.play().catch(() => setPlaying(false));
    else audio.pause();
  }, []);

  const seek = useCallback((seconds: number) => {
    const audio = audioRef.current;
    if (!audio || !Number.isFinite(audio.duration)) return;
    const target = Math.min(Math.max(seconds, 0), Math.max(audio.duration - END_PAD, 0));
    audio.currentTime = target;
    setPosition(target);
  }, []);

  const skip = useCallback((delta: number) => seek((audioRef.current?.currentTime ?? 0) + delta), [seek]);

  const setRate = useCallback((next: number) => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.defaultPlaybackRate = next;
    audio.playbackRate = next;
  }, []);

  const step = useCallback(
    (delta: 1 | -1) => {
      const current = trackRef.current;
      if (!current) return;
      const index = queue.findIndex((t) => t.id === current.id);
      const target = index === -1 ? undefined : queue[index + delta];
      if (target) play(target);
    },
    [queue, play],
  );
  const next = useCallback(() => step(1), [step]);
  const prev = useCallback(() => step(-1), [step]);

  const close = useCallback(() => {
    save();
    audioRef.current?.pause();
    forgetLastTrack();
    startAt.current = null;
    setChosen(null);
    setPlaying(false);
    setExpanded(false);
    setError(false);
    setPosition(0);
    setDuration(0);
  }, [save]);

  // Lock-screen and headset controls. Covers are CSS, so the artwork is the site icon for now.
  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    session.metadata = track
      ? new MediaMetadata({
          title: track.title,
          artist: mediaContent.artist,
          artwork: [{ src: "/favicon.ico", sizes: "48x48" }],
        })
      : null;
  }, [track]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.playbackState = track ? (playing ? "playing" : "paused") : "none";
  }, [track, playing]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    const session = navigator.mediaSession;
    const handlers: [MediaSessionAction, MediaSessionActionHandler][] = [
      ["play", () => toggleTo(true)],
      ["pause", () => toggleTo(false)],
      ["seekbackward", (details) => skip(-(details.seekOffset ?? MEDIA_SESSION_SKIP))],
      ["seekforward", (details) => skip(details.seekOffset ?? MEDIA_SESSION_SKIP)],
      ["seekto", (details) => details.seekTime !== undefined && seek(details.seekTime)],
      ["previoustrack", prev],
      ["nexttrack", next],
    ];
    function toggleTo(shouldPlay: boolean) {
      const audio = audioRef.current;
      if (!audio?.dataset.track) return;
      if (shouldPlay) audio.play().catch(() => setPlaying(false));
      else audio.pause();
    }
    // Browsers throw for actions they do not support; those are skipped.
    const set = (action: MediaSessionAction, handler: MediaSessionActionHandler | null) => {
      try {
        session.setActionHandler(action, handler);
      } catch {}
    };
    handlers.forEach(([action, handler]) => set(action, handler));
    return () => handlers.forEach(([action]) => set(action, null));
  }, [skip, seek, prev, next]);

  const value = useMemo<AudioPlayer>(
    () => ({
      tracks,
      track,
      queue,
      playing,
      position,
      duration,
      rate,
      error,
      expanded,
      progress,
      play,
      pause,
      toggle,
      seek,
      skip,
      setRate,
      next,
      prev,
      close,
      setExpanded,
    }),
    [tracks, track, queue, playing, position, duration, rate, error, expanded, progress, play, pause, toggle, seek, skip, setRate, next, prev, close],
  );

  return (
    <AudioPlayerContext.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        hidden
        onPlay={() => {
          setPlaying(true);
          // A restored track follows the saved progress until it plays; pin it then, or saving
          // its last second would make it "finished" and drop it from the player mid-play.
          setChosen((current) => (current === undefined ? trackRef.current : current));
        }}
        onPause={() => {
          setPlaying(false);
          save();
        }}
        onEnded={() => {
          setPlaying(false);
          save();
        }}
        onTimeUpdate={(event) => setPosition(event.currentTarget.currentTime)}
        onLoadedMetadata={(event) => {
          const audio = event.currentTarget;
          setDuration(audio.duration);
          if (startAt.current) audio.currentTime = Math.min(startAt.current, Math.max(audio.duration - END_PAD, 0));
          startAt.current = null;
        }}
        onRateChange={(event) => setRateState(event.currentTarget.playbackRate)}
        onError={(event) => {
          if (!event.currentTarget.dataset.track) return;
          setError(true);
          setPlaying(false);
        }}
      />
    </AudioPlayerContext.Provider>
  );
}
