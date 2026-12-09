"use client";

import { useRef, type ReactNode } from "react";
import { gsap, markScrubbed, useGSAP } from "@/lib/gsap";
import { DESKTOP, MOTION_OK } from "@/lib/motion";

/**
 * Drifts its content vertically while the page scrolls.
 * `speed` is roughly -1..1; total travel is `speed * 20`% of its height (halved below 1024px).
 */
export function Parallax({
  children,
  speed,
  className,
}: {
  children: ReactNode;
  speed: number;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add({ motion: MOTION_OK, desktop: DESKTOP }, (context) => {
        const { motion, desktop } = context.conditions as { motion: boolean; desktop: boolean };
        if (!motion) return;
        const travel = (speed * 20 * (desktop ? 1 : 0.5)) / 2;
        markScrubbed(ref.current);
        gsap.fromTo(
          ref.current,
          { yPercent: -travel },
          {
            yPercent: travel,
            ease: "none",
            scrollTrigger: {
              trigger: ref.current?.parentElement ?? ref.current,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        );
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
