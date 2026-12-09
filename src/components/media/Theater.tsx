"use client";

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { mediaContent } from "@/content/media";
import type { Video } from "@/content/types";
import { formatDate } from "@/lib/format";
import { Flip, gsap, useGSAP } from "@/lib/gsap";
import { watchUrl } from "@/lib/youtube/links";
import { MOTION_OK } from "@/lib/motion";
import { MediaImage } from "./MediaImage";
import { useDialog } from "@/components/ui/use-dialog";
import { createPlayer, type PlayerHandle } from "./youtube-player";

const REDUCED = "(prefers-reduced-motion: reduce)";

/**
 * The part of the opener the frame grows out of: the marked image box inside it (a card) or
 * around it (a spotlight slide around its Watch now button), or else the element itself.
 */
function flipTarget(origin: HTMLElement | null): HTMLElement | null {
  if (!origin?.isConnected) return null;
  const box =
    origin.querySelector<HTMLElement>("[data-video-frame]") ??
    origin.closest<HTMLElement>("[data-video-frame]") ??
    origin;
  const rect = box.getBoundingClientRect();
  if (rect.width === 0 || rect.height === 0) return null;
  // Growing out of a box of another shape (a 4:5 phone slide) would squash the video: fade instead.
  return Math.abs(rect.width / rect.height - 16 / 9) < 0.15 ? box : null;
}

/**
 * A full message, full screen. The frame grows out of the card that opened it (GSAP Flip) and
 * shrinks back into it on close; under reduced motion, or when the card is gone, it fades.
 */
export function Theater({ video, origin, onClose }: { video: Video; origin: HTMLElement | null; onClose(): void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const handleRef = useRef<PlayerHandle | null>(null);
  const loading = useRef<AbortController | null>(null);
  const closing = useRef(false);
  const [error, setError] = useState(false);
  /** The player is created once the frame has finished growing, so the two never compete. */
  const [frameReady, setFrameReady] = useState(false);
  const ready = useCallback(() => setFrameReady(true), []);
  const titleId = useId();

  const close = useCallback(() => {
    if (closing.current) return;
    closing.current = true;
    // Silence it straight away (a message to the iframe, cheap) and tear it down after the
    // animation, on unmount; a player still loading is cancelled.
    if (handleRef.current) handleRef.current.pause();
    else loading.current?.abort();
    const panel = panelRef.current;
    const frame = frameRef.current;
    const target = flipTarget(origin);
    if (!panel || !frame) {
      onClose();
      return;
    }
    if (!window.matchMedia(MOTION_OK).matches || !target) {
      gsap.to(panel, { opacity: 0, duration: 0.2, ease: "power1.out", onComplete: onClose });
      return;
    }
    gsap.to(panel.querySelectorAll("[data-theater-fade]"), { opacity: 0, duration: 0.3, ease: "power2.in" });
    gsap.killTweensOf(frame);
    Flip.fit(frame, target, { scale: true, duration: 0.5, ease: "expo.inOut", onComplete: onClose });
  }, [origin, onClose]);

  useDialog(panelRef, close);

  useGSAP(
    () => {
      const panel = panelRef.current;
      const frame = frameRef.current;
      if (!panel || !frame) return;
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const fades = panel.querySelectorAll("[data-theater-fade]");
        const target = flipTarget(origin);
        if (!target) {
          gsap.from(panel, { opacity: 0, duration: 0.3, ease: "power1.out", onComplete: ready });
          return;
        }
        gsap.from(fades, { opacity: 0, duration: 0.4, ease: "power2.out" });
        // Sit the frame over the card, then let it grow into place.
        Flip.fit(frame, target, { scale: true });
        gsap.to(frame, { x: 0, y: 0, scaleX: 1, scaleY: 1, duration: 0.6, ease: "expo.out", onComplete: ready });
      });
      mm.add(REDUCED, () => {
        gsap.from(panel, { opacity: 0, duration: 0.2, ease: "power1.out", onComplete: ready });
      });
      return () => mm.revert();
    },
    { scope: panelRef },
  );

  useEffect(() => {
    const host = hostRef.current;
    if (!host || !frameReady || closing.current) return;
    const controller = new AbortController();
    loading.current = controller;
    createPlayer(host, {
      videoId: video.id,
      muted: false,
      controls: true,
      signal: controller.signal,
      onError: () => {
        handleRef.current?.destroy();
        handleRef.current = null;
        setError(true);
      },
    })
      .then((handle) => {
        handleRef.current = handle;
        loading.current = null;
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => {
      controller.abort();
      handleRef.current?.destroy();
      handleRef.current = null;
    };
  }, [video.id, frameReady]);

  return createPortal(
    <div
      ref={panelRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      data-lenis-prevent
      className="fixed inset-0 z-[80] overflow-y-auto overscroll-contain text-paper"
    >
      <div data-theater-fade aria-hidden="true" onClick={close} className="fixed inset-0 bg-ink/95" />

      <button
        type="button"
        data-theater-fade
        aria-label="Close video"
        onClick={close}
        className="fixed right-4 top-4 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-paper/20 bg-ink/60 text-paper backdrop-blur-md transition-colors hover:bg-paper hover:text-ink md:right-6 md:top-6"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M6 6l12 12M18 6 6 18" />
        </svg>
      </button>

      <div className="pointer-events-none relative flex min-h-full items-center justify-center px-4 py-20">
        <div className="pointer-events-auto w-[min(1280px,92vw,calc((100svh-14rem)*16/9))] min-w-[min(320px,92vw)]">
          <div
            ref={frameRef}
            className="relative aspect-video overflow-hidden rounded-xl bg-neutral-950"
          >
            <MediaImage asset={{ src: video.thumbnail, alt: "" }} sizes="(min-width: 1400px) 1280px, 92vw" />
            {error ? (
              <div className="absolute inset-0 flex items-center justify-center bg-ink/70">
                <Button href={watchUrl(video)} variant="solid-light" newTab>
                  {mediaContent.watch} ↗
                </Button>
              </div>
            ) : (
              <div
                key={video.id}
                ref={hostRef}
                className="absolute inset-0"
              />
            )}
          </div>

          <div data-theater-fade className="mt-5 flex flex-wrap items-end justify-between gap-x-8 gap-y-4">
            <div className="min-w-0">
              <div id={titleId}>
                <AccentHeading parts={video.heading} as="h2" className="text-2xl leading-[0.95] md:text-4xl" />
              </div>
              <p className="mt-2 font-sans text-sm text-paper/55">{formatDate(video.publishedAt)}</p>
            </div>
            <Button href={watchUrl(video)} variant="outline-light" newTab>
              {mediaContent.watch} ↗
            </Button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
