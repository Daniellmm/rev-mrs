import { describe, expect, it } from "vitest";
import {
  PROGRESS_KEY,
  forgetLast,
  type ProgressStore,
  inProgressIds,
  isInProgress,
  minutesLeft,
  nextRate,
  readProgress,
  saveProgress,
} from "./audio-progress";

const memory = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};
const empty: ProgressStore = { last: null, tracks: {} };

describe("readProgress", () => {
  it("is empty when nothing is stored", () => {
    expect(readProgress(memory())).toEqual(empty);
  });
  it("is empty when the stored value isn't JSON", () => {
    const s = memory();
    s.setItem(PROGRESS_KEY, "{not json");
    expect(readProgress(s)).toEqual(empty);
  });
  it("is empty when the stored value has the wrong shape", () => {
    const s = memory();
    s.setItem(PROGRESS_KEY, JSON.stringify({ last: 5, tracks: [] }));
    expect(readProgress(s)).toEqual(empty);
  });
  it("is empty when reading throws", () => {
    expect(readProgress({ getItem: () => { throw new DOMException("SecurityError"); } })).toEqual(empty);
  });
});

describe("saveProgress", () => {
  it("records the position and makes the track the last one", () => {
    const s = memory();
    const store = saveProgress(s, empty, "a", 120, 2520, 1000);
    expect(store).toEqual({ last: "a", tracks: { a: { position: 120, duration: 2520, updatedAt: 1000 } } });
    expect(readProgress(s)).toEqual(store);
  });
  it("still returns the new store when storage throws", () => {
    const throwing = { setItem: () => { throw new DOMException("QuotaExceededError"); } };
    expect(() => saveProgress(throwing, empty, "a", 130, 2520, 2000)).not.toThrow();
    expect(saveProgress(throwing, empty, "a", 130, 2520, 2000).tracks.a.position).toBe(130);
  });
});

describe("isInProgress", () => {
  it("needs more than 30 s played", () => {
    expect(isInProgress({ position: 31, duration: 100, updatedAt: 0 })).toBe(true);
    expect(isInProgress({ position: 30, duration: 100, updatedAt: 0 })).toBe(false);
  });
  it("needs more than 30 s left", () => {
    expect(isInProgress({ position: 70, duration: 100, updatedAt: 0 })).toBe(false);
  });
});

describe("inProgressIds", () => {
  it("lists tracks in progress, newest first", () => {
    expect(
      inProgressIds({
        last: "b",
        tracks: {
          a: { position: 60, duration: 600, updatedAt: 1 },
          b: { position: 60, duration: 600, updatedAt: 2 },
          c: { position: 5, duration: 600, updatedAt: 3 },
        },
      }),
    ).toEqual(["b", "a"]);
  });
});

describe("minutesLeft", () => {
  it("rounds the time left up to whole minutes", () => {
    expect(minutesLeft({ position: 1574, duration: 2520, updatedAt: 0 })).toBe(16);
  });
});

describe("nextRate", () => {
  it("cycles 1 → 1.25 → 1.5 → 2 → 1", () => {
    expect(nextRate(1)).toBe(1.25);
    expect(nextRate(1.5)).toBe(2);
    expect(nextRate(2)).toBe(1);
  });
  it("goes back to 1 from an unknown rate", () => {
    expect(nextRate(1.1)).toBe(1);
  });
});

describe("forgetLast", () => {
  // Closing the player means the visitor is done: a reload must not bring it back.
  it("clears the last track but keeps every position", () => {
    const s = memory();
    const store = saveProgress(s, empty, "a", 120, 2520, 1000);
    const next = forgetLast(s, store);
    expect(next).toEqual({ last: null, tracks: store.tracks });
    expect(readProgress(s)).toEqual(next);
  });
});
