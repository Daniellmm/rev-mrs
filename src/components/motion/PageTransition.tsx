"use client";

import { useEffect, useLayoutEffect, type ReactNode } from "react";
import { scheduleRefresh } from "@/lib/gsap";
import { useSmoothScroll } from "./SmoothScroll";

let isFirstMount = true;

/**
 * Resets the scroll to the top on client navigation. It is a layout effect in a sibling
 * rendered BEFORE the page, so it runs before the page's useGSAP layout effects: a
 * ScrollTrigger updates as soon as it is created, so with the old page's scroll position
 * still in place every reveal above that point would fire out of sight.
 */
function ScrollReset() {
  const lenis = useSmoothScroll();

  useLayoutEffect(() => {
    if (isFirstMount) {
      isFirstMount = false;
      return;
    }
    if (lenis) lenis.scrollTo(0, { immediate: true, force: true });
    else window.scrollTo(0, 0);
    // Only on mount: the template remounts on every navigation.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}

/**
 * A black curtain that lifts as each page appears. The lift is a CSS animation,
 * so it can never leave the page covered if JavaScript fails; reduced motion hides it.
 */
export function PageTransition({ children }: { children: ReactNode }) {
  useEffect(() => {
    // Passive effects run after every useGSAP layout effect in the commit, so all of
    // this page's triggers (and the footer's) exist by now: measure them properly.
    scheduleRefresh();
  }, []);

  return (
    <>
      <ScrollReset />
      <div aria-hidden="true" className="curtain" />
      {children}
    </>
  );
}
