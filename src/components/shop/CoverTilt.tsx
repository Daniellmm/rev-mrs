"use client";

import { useRef, type ReactNode } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { DESKTOP, MOTION_OK } from "@/lib/motion";

/**
 * Gives a hero cover its perspective, swings it in on load, and on desktop with a fine pointer
 * tilts it up to ±6° toward the pointer. Under reduced motion the cover rests still.
 *
 * The fade runs on the outer element: opacity below 1 flattens 3D, so fading the swinging layer
 * itself would hide the spine until the end.
 */
export function CoverTilt({ children, className = "" }: { children: ReactNode; className?: string }) {
  const root = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(root.current, { opacity: 0, duration: 0.9, ease: "power2.out", delay: 0.3 });
        gsap.from("[data-swing]", { rotationY: -50, y: 40, duration: 1.4, ease: "expo.out", delay: 0.3 });
      });
      mm.add(`${MOTION_OK} and ${DESKTOP} and (pointer: fine)`, () => {
        const tilt = root.current?.querySelector("[data-tilt]");
        if (!tilt) return;
        const turnY = gsap.quickTo(tilt, "rotationY", { duration: 0.8, ease: "power3" });
        const turnX = gsap.quickTo(tilt, "rotationX", { duration: 0.8, ease: "power3" });
        const move = (event: PointerEvent) => {
          turnY((event.clientX / window.innerWidth - 0.5) * 12);
          turnX(-(event.clientY / window.innerHeight - 0.5) * 12);
        };
        window.addEventListener("pointermove", move);
        return () => window.removeEventListener("pointermove", move);
      });
    },
    { scope: root },
  );

  return (
    <div ref={root} className={`[perspective:1600px] ${className}`}>
      <div data-swing className="[transform-style:preserve-3d]">
        <div data-tilt className="[transform-style:preserve-3d]">
          {children}
        </div>
      </div>
    </div>
  );
}
