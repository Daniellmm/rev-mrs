"use client";

import { useRef, type ReactNode } from "react";
import { gsap, SplitText, useGSAP } from "@/lib/gsap";
import { useFramed } from "@/components/layout/framed";
import { MOTION_OK, REVEAL_START, splitAria, startsInView } from "@/lib/motion";

/**
 * Splits text into masked lines (or characters) that rise into place.
 * Wrap a single heading element: the split (and its aria-label) is applied to
 * that element, so headings keep their role for screen readers.
 * In the dashboard's Live Preview the text is left whole, so it can change as it is typed.
 */
export function SplitReveal({
  children,
  by,
  trigger,
  className,
}: {
  children: ReactNode;
  by: "lines" | "chars";
  trigger: "load" | "scroll";
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const framed = useFramed();

  useGSAP(
    () => {
      const wrapper = ref.current;
      if (!wrapper || framed) return;
      const target = (wrapper.firstElementChild as HTMLElement | null) ?? wrapper;
      const mm = gsap.matchMedia();

      mm.add(MOTION_OK, () => {
        const split = SplitText.create(target, {
          type: by === "chars" ? "lines,chars" : "lines",
          mask: "lines",
          aria: splitAria(target.tagName),
          autoSplit: true,
          onSplit(self) {
            // Line masks clip overflow; pad them so descenders (italic "y", "g") aren't cut off.
            gsap.set(self.masks, { paddingBottom: "0.14em", marginBottom: "-0.14em" });
            return gsap.from(by === "chars" ? self.chars : self.lines, {
              yPercent: 110,
              duration: by === "chars" ? 0.9 : 1.1,
              stagger: by === "chars" ? 0.04 : 0.1,
              ease: "power4.out",
              ...(trigger === "load"
                ? { delay: 0.4 }
                : startsInView(target.getBoundingClientRect().top, window.innerHeight)
                  ? {}
                  : { scrollTrigger: { trigger: target, start: REVEAL_START, once: true } }),
            });
          },
        });
        return () => split.revert();
      });

      return () => mm.revert();
    },
    { scope: ref, dependencies: [framed, by, trigger] },
  );

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}
