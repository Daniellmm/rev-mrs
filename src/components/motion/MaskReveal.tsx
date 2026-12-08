"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK, REVEAL_START, startsInView } from "@/lib/motion";

/** Uncovers its content from the bottom up with a clip-path wipe. */
export function MaskReveal({
  children,
  trigger,
  className,
}: {
  children: ReactNode;
  trigger: "load" | "scroll";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.fromTo(
          ref.current,
          { clipPath: "inset(100% 0% 0% 0%)" },
          {
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 1.2,
            ease: "power4.out",
            clearProps: "clipPath",
            ...(trigger === "load"
              ? { delay: 0.3 }
              : ref.current && startsInView(ref.current.getBoundingClientRect().top, window.innerHeight)
                ? {}
                : { scrollTrigger: { trigger: ref.current, start: REVEAL_START, once: true } }),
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
