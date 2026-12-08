"use client";

import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { gsap, scheduleRefresh, ScrollTrigger } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";

const LenisContext = createContext<Lenis | null>(null);

/** The active Lenis instance, or null when smooth scrolling is off (reduced motion, or before mount). */
export function useSmoothScroll(): Lenis | null {
  return useContext(LenisContext);
}

/**
 * Lenis smooth scrolling driven by GSAP's ticker and kept in sync with ScrollTrigger.
 * Created in an effect (not <ReactLenis>) so switching it on never remounts the page.
 */
export function SmoothScroll({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);

  useEffect(() => {
    const query = window.matchMedia(MOTION_OK);
    let instance: Lenis | null = null;
    const raf = (time: number) => instance?.raf(time * 1000);

    const start = () => {
      instance = new Lenis({ autoRaf: false, lerp: 0.1, anchors: true });
      instance.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      setLenis(instance);
    };
    const stop = () => {
      gsap.ticker.remove(raf);
      instance?.destroy();
      instance = null;
      setLenis(null);
    };
    const sync = () => (query.matches ? start() : stop());

    if (query.matches) start();
    query.addEventListener("change", sync);
    // Late web fonts change line breaks (and SplitText re-splits): measure again.
    document.fonts?.ready.then(scheduleRefresh);
    return () => {
      query.removeEventListener("change", sync);
      stop();
    };
  }, []);

  return <LenisContext.Provider value={lenis}>{children}</LenisContext.Provider>;
}
