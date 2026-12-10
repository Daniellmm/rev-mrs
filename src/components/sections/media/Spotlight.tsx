"use client";

import { useEffect, useRef, useState, type FocusEvent, type KeyboardEvent, type MouseEvent, type PointerEvent } from "react";
import { useAudioPlayer } from "@/components/audio/AudioPlayerProvider";
import { PlayIcon } from "@/components/audio/icons";
import { MediaImage } from "@/components/media/MediaImage";
import { useVideoPlayer } from "@/components/media/VideoPlayerProvider";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { channelLinks, mediaContent } from "@/content/ui";
import type { RichHeading, Video } from "@/content/types";
import { advanceFrom, wrapIndex } from "@/lib/carousel";
import { formatDate } from "@/lib/format";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";
import { PREVIEW_DELAY_MS, PREVIEW_MS, SpotlightPreview, usePreviewAllowed } from "./SpotlightPreview";

const SLIDE_MS = 8000;
const SWIPE_PX = 50;
const PEEK_SCALE = 0.92;
/**
 * How far a neighbour sits from the centre, in slide widths: half the slide plus half the
 * scaled neighbour (0.96) plus a 3% gap, so the gap scales with the slide.
 */
const STEP_PERCENT = 99;

/** The slide's place relative to the active one, wrapping: -1 left, 0 active, 1 right… */
function offsetOf(index: number, active: number, total: number): number {
  const d = wrapIndex(index - active, total);
  return d > total / 2 ? d - total : d;
}

function placement(offset: number) {
  const far = Math.abs(offset) > 1;
  return {
    // x is zeroed because GSAP reads the server-rendered translateX(%) back as pixels of x.
    x: 0,
    xPercent: offset * STEP_PERCENT,
    scale: offset === 0 ? 1 : PEEK_SCALE,
    opacity: far ? 0 : offset === 0 ? 1 : 0.35,
    zIndex: 10 - Math.abs(offset),
  };
}

const GLASS =
  "flex h-12 w-12 items-center justify-center rounded-full border border-paper/20 bg-ink/40 text-paper backdrop-blur-md transition-colors hover:bg-paper hover:text-ink";

/**
 * The slide: 4:5 on phones (a 16:9 slide there is too short for a two- or three-line title),
 * 16:9 from sm; the content width, 72% of it from lg; never taller than 72vh.
 */
const STAGE_VARS =
  "[--slide-w:min(100%,calc(72vh*4/5))] sm:[--slide-w:min(100%,calc(72vh*16/9))] lg:[--slide-w:min(72%,calc(72vh*16/9))]";
const SLIDE_SHAPE = "aspect-[4/5] sm:aspect-video";

/**
 * The newest messages, one large slide at a time with its neighbours peeking (Apple TV-style).
 * On large screens the active slide plays a muted preview; it advances after the preview, or
 * every 8 s where previews don't run. Advancing waits while the pointer or focus is in the
 * carousel; everything (preview included) stops when it is out of view, the tab is hidden, a
 * video is open, or the visitor pauses it. Nothing advances under reduced motion.
 */
export function Spotlight({ slides, fallbackHeading }: { slides: Video[]; fallbackHeading: RichHeading }) {
  const { openMessage, isOpen: videoOpen } = useVideoPlayer();
  const { pause: pauseAudio } = useAudioPlayer();
  const previewAllowed = usePreviewAllowed();
  const sectionRef = useRef<HTMLElement>(null);
  const slideRefs = useRef<(HTMLDivElement | null)[]>([]);
  const placed = useRef(false);
  const drag = useRef<{ x: number; id: number } | null>(null);
  const dragged = useRef(false);
  /** A preview ended while the pointer or focus held the carousel: advance once released. */
  const pendingAdvance = useRef(false);
  const [active, setActive] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [focusedIn, setFocusedIn] = useState(false);
  const [inView, setInView] = useState(true);
  const [tabHidden, setTabHidden] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [muted, setMuted] = useState(true);
  const [previewPlaying, setPreviewPlaying] = useState(false);
  const total = slides.length;
  const controls = total > 1;
  const held = hovered || focusedIn;
  const stopped = !inView || tabHidden || userPaused || videoOpen;
  const paused = held || stopped;
  const slideMs = previewAllowed ? PREVIEW_DELAY_MS + PREVIEW_MS : SLIDE_MS;

  const go = (step: number) => {
    pendingAdvance.current = false;
    setActive((current) => wrapIndex(current + step, total));
  };
  const goTo = (index: number) => {
    pendingAdvance.current = false;
    setActive(wrapIndex(index, total));
  };
  /** Timed advance off slide `from`: the dash and the preview may both fire for one slide. */
  const autoAdvance = (from: number) => {
    pendingAdvance.current = false;
    setActive((current) => advanceFrom(current, from, total));
  };
  const onPreviewEnded = () => {
    if (!controls) return;
    if (held) pendingAdvance.current = true;
    else autoAdvance(active);
  };
  const release = () => {
    if (pendingAdvance.current) autoAdvance(active);
  };
  const toggleSound = () => {
    if (muted) pauseAudio();
    setMuted(!muted);
  };

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || !controls) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.25 });
    observer.observe(section);
    const onVisibility = () => setTabHidden(document.hidden);
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [controls]);

  // Move every slide to its place: instantly the first time, then with GSAP (a cross-fade
  // under reduced motion).
  useGSAP(
    () => {
      const first = !placed.current;
      placed.current = true;
      const motion = window.matchMedia(MOTION_OK).matches;
      slideRefs.current.forEach((el, index) => {
        if (!el) return;
        const { zIndex, ...vars } = placement(offsetOf(index, active, total));
        gsap.set(el, { zIndex });
        if (first || !motion) gsap.set(el, vars);
        else gsap.to(el, { ...vars, duration: 0.8, ease: "expo.out", overwrite: "auto" });
      });
      const current = slideRefs.current[active];
      if (!first && !motion && current) gsap.fromTo(current, { opacity: 0 }, { opacity: 1, duration: 0.3, ease: "power1.out" });
    },
    { dependencies: [active, total], scope: sectionRef },
  );

  if (total === 0) return <SpotlightFallback heading={fallbackHeading} />;

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (!controls || (event.key !== "ArrowLeft" && event.key !== "ArrowRight")) return;
    if ((event.target as HTMLElement).closest("[role='slider'], input")) return;
    event.preventDefault();
    go(event.key === "ArrowRight" ? 1 : -1);
  };
  const onBlur = (event: FocusEvent<HTMLElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
    setFocusedIn(false);
    if (!hovered) release();
  };
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (!controls || (event.pointerType === "mouse" && event.button !== 0)) return;
    drag.current = { x: event.clientX, id: event.pointerId };
    dragged.current = false;
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    const start = drag.current;
    drag.current = null;
    if (!start || start.id !== event.pointerId) return;
    const dx = event.clientX - start.x;
    if (Math.abs(dx) < SWIPE_PX) return;
    dragged.current = true;
    go(dx < 0 ? 1 : -1);
  };
  // A click that ends a drag is not a click.
  const onClickCapture = (event: MouseEvent<HTMLDivElement>) => {
    if (!dragged.current) return;
    dragged.current = false;
    event.preventDefault();
    event.stopPropagation();
  };

  return (
    <section
      ref={sectionRef}
      aria-roledescription="carousel"
      aria-label="Featured messages"
      onKeyDown={onKeyDown}
      onFocus={() => setFocusedIn(true)}
      onBlur={onBlur}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        if (!focusedIn) release();
      }}
      className="overflow-x-clip pt-28 lg:pt-32"
    >
      <Container>
        <div
          onPointerDown={onPointerDown}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            drag.current = null;
          }}
          onClickCapture={onClickCapture}
          onDragStart={(event) => event.preventDefault()}
          className={`relative touch-pan-y select-none ${STAGE_VARS}`}
        >
          {/* Gives the stage the active slide's height; the slides themselves are absolute. */}
          <div aria-hidden="true" className={`invisible mx-auto w-(--slide-w) ${SLIDE_SHAPE}`} />

          {slides.map((video, index) => {
            const isActive = index === active;
            const initial = placement(offsetOf(index, 0, total));
            return (
              <div
                key={video.id}
                ref={(el) => {
                  slideRefs.current[index] = el;
                }}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${total}`}
                aria-hidden={!isActive}
                inert={!isActive}
                data-video-frame
                // The first placement, so the server HTML already looks right; GSAP owns these after.
                style={{
                  transform: `translateX(${initial.xPercent}%) scale(${initial.scale})`,
                  opacity: initial.opacity,
                  zIndex: initial.zIndex,
                }}
                className={`absolute inset-x-0 top-0 mx-auto w-(--slide-w) overflow-hidden rounded-[18px] bg-neutral-900 ${SLIDE_SHAPE}`}
              >
                <MediaImage asset={video.frame} sizes="(min-width: 1024px) 72vw, 100vw" priority={index === 0} />
                <SpotlightPreview
                  video={video}
                  active={isActive && !videoOpen}
                  paused={stopped}
                  muted={muted}
                  onEnded={onPreviewEnded}
                  onPlayingChange={setPreviewPlaying}
                />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
                <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-r from-black/45 to-transparent" />
                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-8 lg:max-w-[75%] lg:p-12">
                  <SectionLabel>
                    {index === 0 ? mediaContent.labels.latest : mediaContent.labels.message} · {formatDate(video.publishedAt)}
                  </SectionLabel>
                  <AccentHeading
                    parts={video.heading}
                    as="h2"
                    className="mt-2 text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.9] [&_em]:text-accent sm:mt-3"
                  />
                  <button
                    type="button"
                    onClick={(event) => openMessage(video.id, event.currentTarget)}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-paper px-5 py-2.5 font-sans text-sm font-semibold text-ink transition-colors hover:bg-neutral-300 sm:mt-6 sm:px-6 sm:py-3"
                  >
                    <PlayIcon playing={false} className="h-4 w-4" />
                    Watch now
                  </button>
                </div>
                {isActive && previewPlaying && (
                  <button
                    type="button"
                    aria-label={muted ? "Turn preview sound on" : "Turn preview sound off"}
                    onClick={toggleSound}
                    className={`${GLASS} absolute bottom-5 right-5 sm:bottom-8 sm:right-8 lg:bottom-12 lg:right-12`}
                  >
                    <SoundIcon on={!muted} />
                  </button>
                )}
              </div>
            );
          })}

          {controls && (
            <>
              <button
                type="button"
                aria-label="Previous message"
                onClick={() => go(-1)}
                className={`${GLASS} absolute left-[calc(50%-var(--slide-w)/2)] top-1/2 z-20 hidden -translate-x-1/2 -translate-y-1/2 lg:flex`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m15 6-6 6 6 6" />
                </svg>
              </button>
              <button
                type="button"
                aria-label="Next message"
                onClick={() => go(1)}
                className={`${GLASS} absolute right-[calc(50%-var(--slide-w)/2)] top-1/2 z-20 hidden -translate-y-1/2 translate-x-1/2 lg:flex`}
              >
                <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </button>
            </>
          )}
        </div>

        {controls && (
          <div className="mt-5 flex items-center justify-center gap-3">
            <div className="flex items-center gap-1">
              {slides.map((video, index) => {
                const isActive = index === active;
                return (
                  <button
                    key={video.id}
                    type="button"
                    aria-label={`Show slide ${index + 1} of ${total}: ${video.title}`}
                    aria-current={isActive ? "true" : undefined}
                    onClick={() => goTo(index)}
                    className="group flex h-8 items-center px-1"
                  >
                    <span
                      className={`relative block h-[3px] overflow-hidden rounded-full bg-paper/25 transition-[width,background-color] duration-500 group-hover:bg-paper/45 ${
                        isActive ? "w-12" : "w-6"
                      }`}
                    >
                      {isActive && (
                        <span
                          onAnimationEnd={() => autoAdvance(active)}
                          style={{ animationDuration: `${slideMs}ms`, animationPlayState: paused ? "paused" : "running" }}
                          className="absolute inset-0 origin-left bg-paper motion-safe:animate-[spotlight-fill_8000ms_linear_forwards]"
                        />
                      )}
                    </span>
                  </button>
                );
              })}
            </div>
            <button
              type="button"
              aria-label={userPaused ? "Play slideshow" : "Pause slideshow"}
              onClick={() => setUserPaused((value) => !value)}
              className="flex h-8 w-8 items-center justify-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper motion-reduce:hidden"
            >
              <PlayIcon playing={!userPaused} className="h-3.5 w-3.5" />
            </button>
          </div>
        )}
      </Container>
    </section>
  );
}

function SoundIcon({ on }: { on: boolean }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4Z" fill="currentColor" stroke="none" />
      {on ? (
        <>
          <path d="M15.5 9a4 4 0 0 1 0 6" />
          <path d="M18 6.5a7.5 7.5 0 0 1 0 11" />
        </>
      ) : (
        <path d="m16 9.5 5 5m0-5-5 5" />
      )}
    </svg>
  );
}

/** Shown when there are no videos at all (the feed failed and nothing is cached). */
function SpotlightFallback({ heading }: { heading: RichHeading }) {
  return (
    <section aria-label="Featured messages" className="pt-28 lg:pt-32">
      <Container>
        <div className="relative mx-auto flex aspect-[4/5] max-h-[72vh] w-full items-end sm:aspect-video overflow-hidden rounded-[18px] bg-ink bg-[radial-gradient(circle_at_80%_20%,rgba(228,22,32,0.55),transparent_60%)] p-6 ring-1 ring-inset ring-paper/10 sm:p-10 lg:w-[72%] lg:p-12">
          <div>
            <AccentHeading
              parts={heading}
              as="h2"
              className="text-[clamp(2.25rem,5vw,3.75rem)] leading-[0.9] [&_em]:text-accent"
            />
            <Button href={channelLinks.channel} variant="solid-light" newTab className="mt-6">
              {mediaContent.fallback.cta} ↗
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
