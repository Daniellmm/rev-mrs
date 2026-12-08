// Import GSAP from here (client components only) so plugins are registered once.
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { Flip } from "gsap/Flip";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(Flip, ScrollTrigger, SplitText, useGSAP);

export { Flip, gsap, ScrollTrigger, SplitText, useGSAP };

let pendingRefresh = 0;

/**
 * Re-measure every ScrollTrigger on the next frame (calls in the same frame share one refresh).
 * A trigger measured on creation still carries its reveal's starting offset; only a global
 * refresh reverts the animations first, and ScrollTrigger's own load-time refresh runs
 * before React has mounted them.
 */
export function scheduleRefresh(): void {
  if (typeof window === "undefined" || pendingRefresh) return;
  pendingRefresh = requestAnimationFrame(() => {
    pendingRefresh = 0;
    ScrollTrigger.refresh();
  });
}
