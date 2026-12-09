"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { gsap, markScrubbed, useGSAP } from "@/lib/gsap";
import { scrollForItem } from "@/lib/horizontal";
import { DESKTOP, MOTION_OK } from "@/lib/motion";
import { useSmoothScroll } from "./SmoothScroll";

/**
 * Desktop with motion: pins the section and slides the track sideways as you scroll down.
 * Everywhere else: a native swipe row with scroll snapping.
 * The section is `overflow-clip`, not `overflow-hidden`: a hidden-overflow box is still a
 * scroll container, so focusing an off-screen card would shove it sideways for good.
 * Instead, focusing a card scrolls the page to the point in the pin where it is visible.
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
  const lenis = useSmoothScroll();
  const lenisRef = useRef(lenis);
  useEffect(() => {
    lenisRef.current = lenis;
  }, [lenis]);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(`${DESKTOP} and ${MOTION_OK}`, () => {
        const track = trackRef.current;
        const bar = barRef.current;
        if (!track || !bar) return;
        track.dataset.pinned = "";
        // The bar too: scaled on every update, it would otherwise repaint the whole pinned section.
        markScrubbed([track, bar]);
        const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);

        const tween = gsap.to(track, {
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

        const onFocusIn = (event: FocusEvent) => {
          const st = tween.scrollTrigger;
          const target = event.target as Element;
          const item = target.closest<HTMLElement>("[data-pinned] > *");
          // Keyboard focus only: a click on a half-visible card should not jump the page.
          if (!st || !item || !target.matches(":focus-visible")) return;
          const rect = item.getBoundingClientRect();
          const pinned = window.scrollY >= st.start && window.scrollY <= st.end;
          // Outside the pin, the browser's own scroll-into-view would stop part-way into it.
          if (pinned && rect.left >= 0 && rect.right <= window.innerWidth) return;
          const top = scrollForItem({
            itemLeft: rect.left - track.getBoundingClientRect().left,
            itemWidth: rect.width,
            viewportWidth: window.innerWidth,
            distance: distance(),
            start: st.start,
            end: st.end,
          });
          if (lenisRef.current) lenisRef.current.scrollTo(top, { immediate: true });
          else window.scrollTo(0, top);
        };
        track.addEventListener("focusin", onFocusIn);

        return () => {
          track.removeEventListener("focusin", onFocusIn);
          delete track.dataset.pinned;
        };
      });
      return () => mm.revert();
    },
    { scope: sectionRef },
  );

  return (
    <section ref={sectionRef} aria-label={label} className={`overflow-clip ${className}`}>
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
