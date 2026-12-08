"use client";

import { useRef, useState, type KeyboardEvent, type PointerEvent } from "react";
import { formatClock } from "@/lib/format";

const STEP = 5;
const PAGE_STEP = 30;

/** The playback position as a draggable, keyboard-operable slider. */
export function ProgressSlider({
  position,
  duration,
  onSeek,
  label,
  className = "",
}: {
  position: number;
  duration: number;
  onSeek(seconds: number): void;
  label: string;
  className?: string;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [dragValue, setDragValue] = useState<number | null>(null);
  const max = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const value = Math.min(dragValue ?? position, max);
  const ratio = max > 0 ? value / max : 0;

  const valueAt = (clientX: number) => {
    const rect = trackRef.current?.getBoundingClientRect();
    if (!rect || rect.width === 0) return 0;
    return Math.min(Math.max((clientX - rect.left) / rect.width, 0), 1) * max;
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (max === 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setDragValue(valueAt(event.clientX));
  };
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (dragValue !== null) setDragValue(valueAt(event.clientX));
  };
  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    if (dragValue === null) return;
    onSeek(valueAt(event.clientX));
    setDragValue(null);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const moves: Record<string, number> = {
      ArrowRight: value + STEP,
      ArrowUp: value + STEP,
      ArrowLeft: value - STEP,
      ArrowDown: value - STEP,
      PageUp: value + PAGE_STEP,
      PageDown: value - PAGE_STEP,
      Home: 0,
      End: max,
    };
    if (!(event.key in moves) || max === 0) return;
    event.preventDefault();
    onSeek(moves[event.key]);
  };

  return (
    <div
      ref={trackRef}
      role="slider"
      tabIndex={0}
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={Math.round(max)}
      aria-valuenow={Math.round(value)}
      aria-valuetext={`${formatClock(value)} of ${formatClock(max)}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={() => setDragValue(null)}
      onKeyDown={onKeyDown}
      className={`group/slider relative flex h-5 cursor-pointer touch-none items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-paper/70 ${className}`}
    >
      <span className="relative h-1 w-full overflow-hidden rounded-full bg-paper/20">
        <span className="absolute inset-y-0 left-0 rounded-full bg-accent" style={{ width: `${ratio * 100}%` }} />
      </span>
      <span
        aria-hidden="true"
        className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-paper opacity-0 shadow transition-opacity group-hover/slider:opacity-100 group-focus-visible/slider:opacity-100"
        style={{ left: `${ratio * 100}%` }}
      />
    </div>
  );
}
