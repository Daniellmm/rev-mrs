"use client";

import { useEffect, type ReactNode } from "react";
import { useSmoothScroll } from "./SmoothScroll";

let isFirstMount = true;

/**
 * A black curtain that lifts as each page appears. The lift is a CSS animation,
 * so it can never leave the page covered if JavaScript fails; reduced motion hides it.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  const lenis = useSmoothScroll();

  useEffect(() => {
    if (isFirstMount) {
      isFirstMount = false;
      return;
    }
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    // Only on mount: the template remounts on every navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <>
      <div aria-hidden="true" className="curtain" />
      {children}
    </>
  );
}
