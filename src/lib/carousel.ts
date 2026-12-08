/** Wraps any integer index into 0..length-1, so previous/next loop around. */
export function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length;
}

/** "01 / 05": 1-based position and total, each padded to two digits. */
export function formatCounter(index: number, length: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(index + 1)} / ${pad(length)}`;
}

/** Steps an index by `delta`, stopping at the first and last items (no wrap). 0 for an empty list. */
export function stepIndex(index: number, delta: number, length: number): number {
  if (length <= 0) return 0;
  return Math.min(Math.max(index + delta, 0), length - 1);
}

/**
 * The next index (wrapping) if `current` is still `from`, the slide a timer was started for;
 * otherwise `current`. Lets two timers for the same slide both fire without skipping one.
 */
export function advanceFrom(current: number, from: number, length: number): number {
  return current === from ? wrapIndex(from + 1, length) : current;
}
