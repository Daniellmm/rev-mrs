"use client";

import {
  PROGRESS_KEY,
  type ProgressStore,
  forgetLast,
  readProgress,
  saveProgress,
} from "@/lib/audio-progress";

/**
 * The saved listening positions as an external store for useSyncExternalStore: empty in the
 * server HTML and during hydration, the browser's copy after that, and shared by every
 * component (and kept in step across tabs).
 */
type MiniStorage = Pick<Storage, "getItem" | "setItem">;

const EMPTY: ProgressStore = { last: null, tracks: {} };
const NO_STORAGE: MiniStorage = { getItem: () => null, setItem: () => {} };
const listeners = new Set<() => void>();
let cache: ProgressStore | null = null;

/** localStorage, or a stand-in that remembers nothing where the browser blocks it. */
function storage(): MiniStorage {
  try {
    return window.localStorage ?? NO_STORAGE;
  } catch {
    return NO_STORAGE;
  }
}

function emit(next: ProgressStore) {
  cache = next;
  listeners.forEach((listener) => listener());
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  const onStorage = (event: StorageEvent) => {
    if (event.key !== PROGRESS_KEY) return;
    cache = null;
    listener();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", onStorage);
  };
}

export function getSnapshot(): ProgressStore {
  cache ??= readProgress(storage());
  return cache;
}

export function getServerSnapshot(): ProgressStore {
  return EMPTY;
}

export function recordPosition(trackId: string, position: number, duration: number): void {
  emit(saveProgress(storage(), getSnapshot(), trackId, position, duration, Date.now()));
}

export function forgetLastTrack(): void {
  emit(forgetLast(storage(), getSnapshot()));
}
