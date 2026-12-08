"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { DESKTOP, MOTION_OK } from "@/lib/motion";

/**
 * Desktop with motion: pins the section and slides the track sideways as you scroll down.
 * Everywhere else: a native swipe row with scroll snapping.
 */
export function HorizontalScroll({
  children,
  label,
  header,
  className = "",
}: {
  children: ReactNode;
  label: string;
  header?: ReactNode;
  className?: string;
}) {
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
        const track = trackRef.current;
        const bar = barRef.current;
        if (!track || !bar) return;
        track.dataset.pinned = "";
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        gsap.to(track, {
          x: () => -distance(),
          ease: "none",
          scrollTrigger: {
            trigger: sectionRef.current,
            start: "top top",
            end: () => `+=${distance()}`,
            pin: true,
            scrub: 1,
            invalidateOnRefresh: true,
            onUpdate: (self) => gsap.set(bar, { scaleX: self.progress }),
          },
        });

        return () => {
          delete track.dataset.pinned;
        };
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} aria-label={label} className={`overflow-hidden ${className}`}>
      {header}
      <div
        ref={trackRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-4 [scrollbar-width:none] md:gap-6 md:px-10 data-[pinned]:w-max data-[pinned]:snap-none data-[pinned]:overflow-visible"
      >
        {children}
      </div>
      <div aria-hidden="true" className="mx-5 mt-8 hidden h-px bg-paper/15 md:mx-10 lg:block">
        <div ref={barRef} className="h-px origin-left scale-x-0 bg-paper" />
      </div>
    </section>
  );
}
