"use client";

import { useCallback, useEffect, useId, useRef, useState, type TouchEvent, type WheelEvent } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/Button";
import { mediaContent } from "@/content/media";
import type { Video } from "@/content/types";
import { stepIndex } from "@/lib/carousel";
import { formatViews } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";
import { watchUrl } from "@/lib/youtube/links";
import { MOTION_OK } from "@/lib/motion";
import { MediaImage } from "./MediaImage";
import { useDialog } from "@/components/ui/use-dialog";
import { createPlayer, type PlayerHandle } from "./youtube-player";

/** One wheel or trackpad gesture moves one Short. */
const WHEEL_GAP_MS = 600;
const SWIPE_PX = 60;
/** Room left clear at the bottom of the video for YouTube's own control bar. */
const CONTROLS_CLEARANCE = "bottom-14";

const ARROW =
  "flex h-12 w-12 items-center justify-center rounded-full border border-paper/20 bg-paper/5 text-paper backdrop-blur-md transition-colors hover:bg-paper hover:text-ink disabled:pointer-events-none disabled:opacity-25";

/**
 * Shorts, one at a time, stepped vertically like a phone feed: swipe, wheel, ↑/↓ or the arrow
 * buttons, stopping at the first and last. Only the current Short has a player; its neighbours
 * show their covers. Once the Short is playing, a layer over the video (clear of YouTube's
 * control bar) catches swipes and taps, since the iframe would otherwise swallow them; before
 * that it lets taps through to YouTube's own play button.
 */
export function ShortsViewer({ shorts, startIndex, onClose }: { shorts: Video[]; startIndex: number; onClose(): void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<PlayerHandle | null>(null);
  const playingRef = useRef(false);
  const closing = useRef(false);
  const lastWheel = useRef(0);
  const touchStart = useRef<number | null>(null);
  const [index, setIndex] = useState(startIndex);
  const [startedId, setStartedId] = useState<string | null>(null);
  const [errorId, setErrorId] = useState<string | null>(null);
  const titleId = useId();

  const current = shorts[index];
  const started = startedId === current.id;
  const total = shorts.length;

  const step = useCallback((delta: number) => setIndex((i) => stepIndex(i, delta, total)), [total]);

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    handleRef.current?.destroy();
    handleRef.current = null;
    const panel = panelRef.current;
    if (!panel || !window.matchMedia(MOTION_OK).matches) {
      onClose();
      return;
    }
    gsap.to(panel, { opacity: 0, duration: 0.25, ease: "power2.in", onComplete: onClose });
  }, [onClose]);

  useDialog(panelRef, close, (event) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    step(event.key === "ArrowDown" ? 1 : -1);
  });

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(panelRef.current, { opacity: 0, duration: 0.35, ease: "power2.out" });
        gsap.from("[data-shorts-column]", { scale: 0.94, duration: 0.6, ease: "expo.out" });
      });
      return () => mm.revert();
    },
    { scope: panelRef },
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;
    const id = current.id;
    const controller = new AbortController();
    playingRef.current = false;
    createPlayer(host, {
      videoId: id,
      muted: false,
      controls: true,
      signal: controller.signal,
      onPlaying: () => {
        playingRef.current = true;
        setStartedId(id);
      },
      onPaused: () => {
        playingRef.current = false;
      },
      onError: () => {
        handleRef.current?.destroy();
        handleRef.current = null;
        setErrorId(id);
      },
    })
      .then((handle) => {
        handleRef.current = handle;
      })
      .catch(() => {
        if (!controller.signal.aborted) setErrorId(id);
      });
    return () => {
      controller.abort();
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, [current.id]);

  const onWheel = (event: WheelEvent) => {
    if (Math.abs(event.deltaY) < 4 || Math.abs(event.deltaY) < Math.abs(event.deltaX)) return;
    const now = event.timeStamp;
    if (now - lastWheel.current < WHEEL_GAP_MS) return;
    lastWheel.current = now;
    step(event.deltaY > 0 ? 1 : -1);
  };
  const onTouchStart = (event: TouchEvent) => {
    touchStart.current = event.touches[0]?.clientY ?? null;
  };
  const onTouchEnd = (event: TouchEvent) => {
    const start = touchStart.current;
    touchStart.current = null;
    const end = event.changedTouches[0]?.clientY;
    if (start === null || end === undefined || Math.abs(end - start) < SWIPE_PX) return;
    step(end < start ? 1 : -1);
  };
  const onTap = () => {
    const handle = handleRef.current;
    if (!handle) return;
    if (playingRef.current) handle.pause();
    else handle.play();
  };

  const visible = [index - 1, index, index + 1].filter((i) => i >= 0 && i < total);

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent
      onWheel={onWheel}
      onTouchStart={onTouchStart}
      onTouchEnd={onTouchEnd}
      className="fixed inset-0 z-[80] flex touch-none items-center justify-center overflow-hidden bg-ink text-paper"
    >
      <p aria-live="polite" className="sr-only">
        {`Short ${index + 1} of ${total}: ${current.title}`}
      </p>

      <button
        type="button"
        aria-label="Close Shorts"
        onClick={close}
        className="fixed right-4 top-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-paper/20 bg-ink/60 text-paper backdrop-blur-md transition-colors hover:bg-paper hover:text-ink md:right-6 md:top-6"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>

      <div data-shorts-column className="relative h-full w-full md:aspect-[9/16] md:h-svh md:w-auto">
        <div className="relative h-full w-full overflow-hidden bg-neutral-950">
          {visible.map((i) => {
            const video = shorts[i];
            const isCurrent = i === index;
            return (
              <div
                key={video.id}
                aria-hidden={!isCurrent}
                style={{ transform: `translateY(${(i - index) * 100}%)` }}
                className="absolute inset-0 motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.16,1,0.3,1)]"
              >
                <MediaImage asset={{ src: video.thumbnail, alt: "" }} sizes="(min-width: 768px) 56svh, 100vw" />
                {isCurrent &&
                  (errorId === video.id ? (
                    <div className="absolute inset-0 flex items-center justify-center bg-ink/70">
                      <Button href={watchUrl(video)} variant="solid-light" newTab>
                        {mediaContent.watch} ↗
                      </Button>
                    </div>
                  ) : (
                    <div
                      ref={hostRef}
                      className="absolute inset-0"
                    />
                  ))}
              </div>
            );
          })}

          <div
            aria-hidden="true"
            onClick={onTap}
            className={`absolute inset-x-0 top-0 z-10 ${CONTROLS_CLEARANCE} ${started ? "" : "pointer-events-none"}`}
          />

          <div
            className={`pointer-events-none absolute inset-x-0 ${CONTROLS_CLEARANCE} z-20 bg-gradient-to-t from-black/80 via-black/30 to-transparent px-5 pb-4 pt-24`}
          >
            <p id={titleId} className="line-clamp-3 font-sans text-base font-semibold leading-snug">
              {current.title}
            </p>
            <p className="mt-1 font-sans text-sm text-paper/70">{formatViews(current.views)}</p>
            <a
              href={watchUrl(current)}
              target="_blank"
              rel="noopener noreferrer"
              className="pointer-events-auto mt-3 inline-flex rounded-full border border-paper/40 px-4 py-2 font-sans text-xs font-semibold tracking-wide transition-colors hover:bg-paper hover:text-ink"
            >
              {mediaContent.watch} ↗<span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <div className="absolute left-full top-1/2 ml-6 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          <button type="button" aria-label="Previous Short" onClick={() => step(-1)} disabled={index === 0} className={ARROW}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m6 15 6-6 6 6" />
            </svg>
          </button>
          <button type="button" aria-label="Next Short" onClick={() => step(1)} disabled={index === total - 1} className={ARROW}>
            <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
