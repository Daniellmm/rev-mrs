"use client";

import { useRef, type ReactNode } from "react";
import { gsap, markScrubbed, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";

/** Background that eases from 1.15× to 1× while its section scrolls through the viewport. */
export function ScrubZoom({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        markScrubbed(ref.current);
        gsap.fromTo(
          ref.current,
          { scale: 1.15 },
          {
            scale: 1,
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
