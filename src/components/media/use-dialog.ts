"use client";

import { useEffect, useRef, type RefObject } from "react";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * What every video dialog does while it is mounted: lock page scrolling (and Lenis), move focus
 * inside, keep Tab inside, close on Esc. Everything is undone on unmount, including when the
 * visitor leaves the page with the dialog still open.
 *
 * Focus can also leave through the YouTube iframe, where our keydown handler can't see Tab, so
 * focus landing anywhere outside the panel is sent back to its first control.
 */
export function useDialog(
  panelRef: RefObject<HTMLElement | null>,
  onEscape: () => void,
  onKeyDown?: (event: KeyboardEvent) => void,
) {
  const lenis = useSmoothScroll();
  const handlers = useRef({ onEscape, onKeyDown });

  useEffect(() => {
    handlers.current = { onEscape, onKeyDown };
  });

  useEffect(() => {
    const panel = panelRef.current;
    if (!panel) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();

    const focusables = () => [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)];
    focusables()[0]?.focus({ preventScroll: true });

    const keydown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        handlers.current.onEscape();
        return;
      }
      if (event.key !== "Tab") {
        handlers.current.onKeyDown?.(event);
        return;
      }
      const items = focusables();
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
    const focusin = (event: FocusEvent) => {
      if (event.target instanceof Node && !panel.contains(event.target)) focusables()[0]?.focus({ preventScroll: true });
    };

    document.addEventListener("keydown", keydown);
    document.addEventListener("focusin", focusin);
    return () => {
      document.removeEventListener("keydown", keydown);
      document.removeEventListener("focusin", focusin);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
    };
  }, [panelRef, lenis]);
}
