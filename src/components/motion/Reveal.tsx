"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK, REVEAL_START, startsInView } from "@/lib/motion";

type Tag = "div" | "section" | "li" | "p" | "span" | "figure";

/** Fades and rises into place: on page load (`trigger="load"`) or the first time it scrolls into view. */
export function Reveal({
  children,
  as = "div",
  delay = 0,
  y = 40,
  trigger = "scroll",
  className,
}: {
  children: ReactNode;
  as?: Tag;
  delay?: number;
  y?: number;
  trigger?: "load" | "scroll";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const Component = as as "div";

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        const el = ref.current;
        const onScroll = trigger === "scroll" && !!el && !startsInView(el.getBoundingClientRect().top, window.innerHeight);
        gsap.from(el, {
          opacity: 0,
          y,
          duration: 1.1,
          delay,
          ease: "power3.out",
          ...(onScroll ? { scrollTrigger: { trigger: el, start: REVEAL_START, once: true } } : {}),
        });
      });
      return () => mm.revert();
    },
    { scope: ref },
  );

  return (
    <Component ref={ref} className={className}>
      {children}
    </Component>
  );
}
