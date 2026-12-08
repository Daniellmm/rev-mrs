/** The only thing the site keeps in the visitor's browser: where they stopped listening. */
export const PROGRESS_KEY = "revstella:audio:v1";

export type ProgressEntry = { position: number; duration: number; updatedAt: number };
export type ProgressStore = { last: string | null; tracks: Record<string, ProgressEntry> };

/** A track counts as "in progress" with more than this played and more than this left. */
const MARGIN_SECONDS = 30;

export const RATES = [1, 1.25, 1.5, 2] as const;

const emptyStore = (): ProgressStore => ({ last: null, tracks: {} });

function isEntry(value: unknown): value is ProgressEntry {
  if (!value || typeof value !== "object") return false;
  const entry = value as Record<string, unknown>;
  return ["position", "duration", "updatedAt"].every((key) => Number.isFinite(entry[key]));
}

/** The saved record, or an empty one when nothing valid is stored or storage is unavailable. */
export function readProgress(storage: Pick<Storage, "getItem">): ProgressStore {
  try {
    const raw = storage.getItem(PROGRESS_KEY);
    if (!raw) return emptyStore();
    const value = JSON.parse(raw) as unknown;
    if (!value || typeof value !== "object") return emptyStore();
    const { last, tracks } = value as Record<string, unknown>;
    if ((last !== null && typeof last !== "string") || !tracks || typeof tracks !== "object" || Array.isArray(tracks)) {
      return emptyStore();
    }
    const valid = Object.entries(tracks).filter(([, entry]) => isEntry(entry)) as [string, ProgressEntry][];
    return { last, tracks: Object.fromEntries(valid) };
  } catch {
    return emptyStore();
  }
}

/** Records a position and returns the new record. Never throws: a full or blocked storage is ignored. */
export function saveProgress(
  storage: Pick<Storage, "setItem">,
  store: ProgressStore,
  trackId: string,
  position: number,
  duration: number,
  now: number,
): ProgressStore {
  const next: ProgressStore = {
    last: trackId,
    tracks: { ...store.tracks, [trackId]: { position, duration, updatedAt: now } },
  };
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Private browsing or a full quota: keep playing, just don't remember.
  }
  return next;
}

/** Clears the "last track" (so a reload won't restore the player) and keeps every position. */
export function forgetLast(storage: Pick<Storage, "setItem">, store: ProgressStore): ProgressStore {
  const next: ProgressStore = { last: null, tracks: store.tracks };
  try {
    storage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {
    // Storage unavailable: nothing to forget.
  }
  return next;
}

export function isInProgress(entry: ProgressEntry): boolean {
  return entry.position > MARGIN_SECONDS && entry.duration - entry.position > MARGIN_SECONDS;
}

/** Tracks the visitor stopped part-way through, most recently played first. */
export function inProgressIds(store: ProgressStore): string[] {
  return Object.entries(store.tracks)
    .filter(([, entry]) => isInProgress(entry))
    .sort(([, a], [, b]) => b.updatedAt - a.updatedAt)
    .map(([id]) => id);
}

export function minutesLeft(entry: ProgressEntry): number {
  return Math.ceil((entry.duration - entry.position) / 60);
}

/** The next playback speed: 1 → 1.25 → 1.5 → 2 → 1. */
export function nextRate(rate: number): number {
  const index = RATES.indexOf(rate as (typeof RATES)[number]);
  return index === -1 ? RATES[0] : RATES[(index + 1) % RATES.length];
}
