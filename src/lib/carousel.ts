/** Wraps any integer index into 0..length-1, so previous/next loop around. */
export function wrapIndex(index: number, length: number): number {
  return ((index % length) + length) % length;
}

/** "01 / 05": 1-based position and total, each padded to two digits. */
export function formatCounter(index: number, length: number): string {
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${pad(index + 1)} / ${pad(length)}`;
}
