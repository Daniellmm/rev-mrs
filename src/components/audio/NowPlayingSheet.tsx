"use client";

import { useCallback, useEffect, useId, useRef, type PointerEvent, type ReactNode, type RefObject } from "react";
import { createPortal } from "react-dom";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import { AudioCover } from "@/components/sections/media/AudioCover";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { mediaContent } from "@/content/media";
import { nextRate } from "@/lib/audio-progress";
import { formatClock } from "@/lib/format";
import { gsap } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";
import { useAudioPlayer } from "./AudioPlayerProvider";
import { PlayIcon, SkipIcon, TrackIcon } from "./icons";
import { ProgressSlider } from "./ProgressSlider";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';
const SKIP = 15;
/** How far the handle has to be dragged down before letting go collapses the sheet. */
const DRAG_TO_CLOSE = 80;

function ControlButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick(): void;
  disabled?: boolean;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      disabled={disabled}
      className="flex h-12 w-12 items-center justify-center rounded-full text-paper/80 transition-colors hover:bg-paper/10 hover:text-paper disabled:pointer-events-none disabled:opacity-30"
    >
      {children}
    </button>
  );
}

/**
 * The "Now playing" screen: a sheet that slides up over the page with a large cover, the
 * progress bar, ±15 s, speed and previous/next. Esc, the collapse button or dragging the
 * handle down closes it, and focus goes back to the dock's expand button.
 */
export function NowPlayingSheet({ returnFocusTo }: { returnFocusTo: RefObject<HTMLButtonElement | null> }) {
  const player = useAudioPlayer();
  const { track, expanded, setExpanded } = player;
  const sheetRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const dragOffset = useRef(0);
  const closing = useRef(false);
  const titleId = useId();
  const lenis = useSmoothScroll();

  /** Slides the sheet down (instantly under reduced motion), then unmounts it. */
  const collapse = useCallback(() => {
    if (closing.current) return;
    const finish = () => {
      closing.current = false;
      setExpanded(false);
      returnFocusTo.current?.focus();
    };
    const sheet = sheetRef.current;
    if (!sheet || !window.matchMedia(MOTION_OK).matches) {
      finish();
      return;
    }
    closing.current = true;
    gsap.to(backdropRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(sheet, { yPercent: 100, y: 0, duration: 0.35, ease: "power2.in", onComplete: finish });
  }, [setExpanded, returnFocusTo]);

  const open = expanded && track !== null;

  useEffect(() => {
    if (!open) return;
    const sheet = sheetRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    sheet?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(backdropRef.current, { opacity: 0, duration: 0.4, ease: "power2.out" });
      gsap.from(sheet, { yPercent: 100, duration: 0.5, ease: "expo.out" });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        collapse();
        return;
      }
      if (event.key !== "Tab" || !sheet) return;
      const items = [...sheet.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
      mm.revert();
      closing.current = false;
    };
  }, [open, collapse, lenis]);

  if (!open || !track) return null;

  const index = player.queue.findIndex((t) => t.id === track.id);
  const hasPrev = index > 0;
  const hasNext = index !== -1 && index < player.queue.length - 1;
  const left = Math.max(player.duration - player.position, 0);

  const onHandleDown = (event: PointerEvent<HTMLDivElement>) => {
    event.currentTarget.setPointerCapture(event.pointerId);
    dragStart.current = event.clientY;
    dragOffset.current = 0;
  };
  const onHandleMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragStart.current === null) return;
    dragOffset.current = Math.max(event.clientY - dragStart.current, 0);
    gsap.set(sheetRef.current, { y: dragOffset.current });
  };
  const onHandleUp = () => {
    if (dragStart.current === null) return;
    dragStart.current = null;
    if (dragOffset.current > DRAG_TO_CLOSE) collapse();
    else gsap.to(sheetRef.current, { y: 0, duration: 0.3, ease: "power3.out" });
  };

  return createPortal(
    <>
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={collapse}
        className="fixed inset-0 z-[80] bg-ink/70 backdrop-blur-md"
      />
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        data-lenis-prevent
        className="fixed inset-x-0 bottom-0 z-[80] mx-auto flex max-h-svh w-full max-w-[560px] flex-col overflow-y-auto overscroll-contain rounded-t-[28px] border border-b-0 border-paper/10 bg-neutral-950 px-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] text-paper shadow-[0_-24px_80px_rgba(0,0,0,0.7)] sm:px-10"
      >
        <div
          aria-hidden="true"
          onPointerDown={onHandleDown}
          onPointerMove={onHandleMove}
          onPointerUp={onHandleUp}
          onPointerCancel={onHandleUp}
          className="-mx-6 flex h-8 shrink-0 cursor-grab touch-none items-center justify-center active:cursor-grabbing sm:-mx-10"
        >
          <span className="h-1.5 w-11 rounded-full bg-paper/25" />
        </div>

        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Collapse player"
            onClick={collapse}
            className="-ml-2 flex h-10 w-10 items-center justify-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
          >
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
          <SectionLabel>Now playing</SectionLabel>
          <span aria-hidden="true" className="w-10" />
        </div>

        <div className="mx-auto mt-4 w-full max-w-[340px] sm:mt-6">
          <AudioCover track={track} size="hero" />
        </div>

        <div className="mt-7">
          <h2 id={titleId} className="font-sans text-xl font-semibold leading-snug sm:text-2xl">
            {track.title}
          </h2>
          <p className="mt-1 font-sans text-sm text-paper/55">{mediaContent.artist}</p>
        </div>

        <div className="mt-6">
          {player.error ? (
            <p className="font-sans text-sm text-paper/70">{mediaContent.audioError}</p>
          ) : (
            <>
              <ProgressSlider
                position={player.position}
                duration={player.duration}
                onSeek={player.seek}
                label={`Position in ${track.title}`}
              />
              <div className="mt-1.5 flex justify-between font-sans text-xs tabular-nums text-paper/55">
                <span>{formatClock(player.position)}</span>
                <span>-{formatClock(left)}</span>
              </div>
            </>
          )}
        </div>

        <div className="mt-5 flex items-center justify-between">
          <ControlButton label="Previous message" onClick={player.prev} disabled={!hasPrev}>
            <TrackIcon direction={-1} />
          </ControlButton>
          <ControlButton label="Back 15 seconds" onClick={() => player.skip(-SKIP)} disabled={player.error}>
            <SkipIcon direction={-1} seconds={SKIP} />
          </ControlButton>
          <button
            type="button"
            aria-label={player.playing ? "Pause" : "Play"}
            onClick={player.toggle}
            disabled={player.error}
            className="flex h-16 w-16 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:scale-105 active:scale-95 disabled:opacity-40"
          >
            <PlayIcon playing={player.playing} className="h-6 w-6" />
          </button>
          <ControlButton label="Forward 15 seconds" onClick={() => player.skip(SKIP)} disabled={player.error}>
            <SkipIcon direction={1} seconds={SKIP} />
          </ControlButton>
          <ControlButton label="Next message" onClick={player.next} disabled={!hasNext}>
            <TrackIcon direction={1} />
          </ControlButton>
        </div>

        <div className="mt-6 flex justify-center">
          <button
            type="button"
            aria-label={`Playback speed ${player.rate}×`}
            onClick={() => player.setRate(nextRate(player.rate))}
            className="min-w-16 rounded-full border border-paper/20 px-4 py-1.5 font-sans text-sm font-semibold tabular-nums text-paper/80 transition-colors hover:border-paper/40 hover:text-paper"
          >
            {player.rate}×
          </button>
        </div>
      </div>
    </>,
    document.body,
  );
}
