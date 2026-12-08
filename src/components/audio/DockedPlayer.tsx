"use client";

import { useRef, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { AudioCover } from "@/components/sections/media/AudioCover";
import { mediaContent } from "@/content/media";
import { formatClock } from "@/lib/format";
import { useAudioPlayer } from "./AudioPlayerProvider";
import { PlayIcon } from "./icons";
import { NowPlayingSheet } from "./NowPlayingSheet";
import { ProgressSlider } from "./ProgressSlider";

const ICON = "h-5 w-5";

function IconButton({
  label,
  onClick,
  children,
  expanded,
  ref,
}: {
  label: string;
  onClick(): void;
  children: ReactNode;
  expanded?: boolean;
  ref?: Ref<HTMLButtonElement>;
}) {
  return (
    <button
      ref={ref}
      type="button"
      aria-label={label}
      aria-expanded={expanded}
      onClick={onClick}
      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
    >
      {children}
    </button>
  );
}

/**
 * The glass pill at the bottom of every page while a message is loaded. It renders an
 * in-flow spacer too, so the end of the page can scroll clear of it.
 */
export function DockedPlayer() {
  const player = useAudioPlayer();
  const expandRef = useRef<HTMLButtonElement>(null);
  const { track } = player;
  if (!track) return null;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== " ") return;
    const target = event.target as HTMLElement;
    if (target.closest("button, [role='slider'], a, input")) return;
    event.preventDefault();
    player.toggle();
  };

  return (
    <>
      <div aria-hidden="true" className="h-36 md:h-28" />
      <div
        role="region"
        aria-label="Audio player"
        onKeyDown={onKeyDown}
        className="fixed inset-x-2 bottom-[max(0.5rem,env(safe-area-inset-bottom))] z-40 mx-auto flex max-w-[640px] flex-wrap items-center gap-x-3 gap-y-1 rounded-2xl border border-paper/15 bg-neutral-900/80 py-2 pl-2 pr-3 text-paper shadow-[0_18px_50px_rgba(0,0,0,0.6)] backdrop-blur-xl md:bottom-6 md:flex-nowrap md:rounded-full md:pr-4"
      >
        <AudioCover track={track} size="art" />
        <div className="min-w-0 flex-1 md:max-w-[190px]">
          <p className="truncate font-sans text-sm font-semibold">{track.title}</p>
          <p className="truncate font-sans text-xs text-paper/55">{mediaContent.artist}</p>
        </div>
        <button
          type="button"
          aria-label={player.playing ? "Pause" : "Play"}
          onClick={player.toggle}
          disabled={player.error}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:scale-105 disabled:opacity-40"
        >
          <PlayIcon playing={player.playing} className="h-4 w-4" />
        </button>
        <div className="order-last flex basis-full items-center gap-3 px-1 md:order-none md:basis-auto md:flex-1 md:px-0">
          {player.error ? (
            <p role="alert" className="font-sans text-xs text-paper/70">
              {mediaContent.audioError}
            </p>
          ) : (
            <>
              <ProgressSlider
                position={player.position}
                duration={player.duration}
                onSeek={player.seek}
                label={`Position in ${track.title}`}
                className="flex-1"
              />
              <span className="w-12 shrink-0 text-right font-sans text-[11px] tabular-nums text-paper/55">
                -{formatClock(Math.max(player.duration - player.position, 0))}
              </span>
            </>
          )}
        </div>
        <IconButton ref={expandRef} label="Open player" expanded={player.expanded} onClick={() => player.setExpanded(true)}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="m6 15 6-6 6 6" />
          </svg>
        </IconButton>
        <IconButton label="Close player" onClick={player.close}>
          <svg aria-hidden="true" viewBox="0 0 24 24" className={ICON} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d="M6 6l12 12M18 6 6 18" />
          </svg>
        </IconButton>
      </div>
      <NowPlayingSheet returnFocusTo={expandRef} />
    </>
  );
}
