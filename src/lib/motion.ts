/** Every animation runs only when this matches. */
export const MOTION_OK = "(prefers-reduced-motion: no-preference)";
/** Desktop-only motion such as pinning. */
export const DESKTOP = "(min-width: 1024px)";
/**
 * Where scroll reveals start. clamp() caps the start at the maximum scroll, so
 * content near the bottom of a short page still reveals once the visitor gets there.
 */
export const REVEAL_START = "clamp(top 85%)";

/**
 * True when an element's top is already above REVEAL_START's 85% line. clamp() pins such a
 * trigger's start to scroll 0, where it never fires until the visitor scrolls, so reveals
 * that start in view play straight away instead.
 */
export function startsInView(top: number, viewportHeight: number): boolean {
  return top < viewportHeight * 0.85;
}

/**
 * SplitText's aria mode for a split target. "auto" puts aria-label on the target, which is
 * only allowed on elements with a role (headings). Elsewhere use "none": line splitting keeps
 * whole words in each line, so the text still reads normally. (Character splitting is only
 * used on headings.)
 */
export function splitAria(tagName: string): "auto" | "none" {
  return /^H[1-6]$/.test(tagName) ? "auto" : "none";
}
