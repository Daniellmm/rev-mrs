import { useSyncExternalStore } from "react";

/**
 * True when the page is inside a frame, which on this site means the dashboard's Live Preview.
 * A parent that can't be read is another site's frame, so that counts as framed too.
 */
export function isFramed(win: { self: unknown; top: unknown }): boolean {
  try {
    return win.self !== win.top;
  } catch {
    return true;
  }
}

const neverChanges = () => () => {};

/**
 * Whether the page is in the dashboard's Live Preview: `null` on the server and until the
 * page's script runs, so nothing that depends on it can flash in the wrong place.
 */
export function useFramed(): boolean | null {
  return useSyncExternalStore(neverChanges, () => isFramed(window), () => null);
}
