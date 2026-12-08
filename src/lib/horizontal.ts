/**
 * The page scroll position that brings one item of a pinned horizontal track into view,
 * centred where the track allows. Page scroll `start`..`end` slides the track 0..`distance`
 * px to the left; `itemLeft` is the item's offset from the start of the track.
 */
export function scrollForItem({
  itemLeft,
  itemWidth,
  viewportWidth,
  distance,
  start,
  end,
}: {
  itemLeft: number;
  itemWidth: number;
  viewportWidth: number;
  distance: number;
  start: number;
  end: number;
}): number {
  if (distance <= 0 || end <= start) return start;
  const centred = itemLeft - (viewportWidth - itemWidth) / 2;
  const x = Math.min(Math.max(centred, 0), distance);
  return start + (x / distance) * (end - start);
}
