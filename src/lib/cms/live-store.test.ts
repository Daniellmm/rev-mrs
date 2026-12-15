import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { about, img } from "./__fixtures__/docs";
import { createLiveStore } from "./live-store";

const origin = "http://localhost:3000";
type Event = { origin: string; data: unknown };

function setup(fetchFilled = vi.fn(async (): Promise<unknown> => ({}))) {
  let send: ((e: Event) => void) | null = null;
  const stop = vi.fn();
  const listen = vi.fn((cb: (e: Event) => void) => {
    send = cb;
    return stop;
  });
  const store = createLiveStore({ origin, listen, fetchFilled, delayMs: 150 });
  const post = (data: Record<string, unknown>) =>
    send?.({ origin, data: { type: "payload-live-preview", globalSlug: "about", data } });
  return { store, listen, stop, fetchFilled, post };
}

const form = (extra: Record<string, unknown> = {}) => ({
  ...about,
  hero: { ...about.hero, portrait: 8, collage: [6] },
  story: { ...about.story, portrait: 5 },
  ...extra,
});

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("createLiveStore", () => {
  it("returns nothing until a message arrives", () => {
    const { store } = setup();
    store.register("about", about);
    store.subscribe(() => {});
    expect(store.get("about")).toBeUndefined();
  });

  it("returns the resolved document after one, and tells subscribers once per message", () => {
    const { store, post } = setup();
    store.register("about", about);
    const cb = vi.fn();
    store.subscribe(cb);
    post(form({ quote: "New words" }));
    expect(store.get("about")).toEqual({ ...about, quote: "New words" });
    expect(cb).toHaveBeenCalledTimes(1);
  });

  it("keeps the live copy when a newer initial doc is registered", () => {
    const { store, post } = setup();
    store.register("about", about);
    store.subscribe(() => {});
    post(form({ quote: "Typed" }));
    store.register("about", { ...about, quote: "Saved earlier" });
    expect((store.get("about") as typeof about).quote).toBe("Typed");
  });

  it("fills in an unknown picture once, after the debounce", async () => {
    const picked = img(42, "new.jpg");
    const fetchFilled = vi.fn(async () => ({ ...about, hero: { ...about.hero, portrait: picked } }));
    const { store, post } = setup(fetchFilled);
    store.register("about", about);
    store.subscribe(() => {});
    post(form({ hero: { ...about.hero, portrait: 42, collage: [6] }, quote: "a" }));
    await vi.advanceTimersByTimeAsync(10);
    post(form({ hero: { ...about.hero, portrait: 42, collage: [6] }, quote: "ab" }));
    expect(fetchFilled).not.toHaveBeenCalled();
    await vi.advanceTimersByTimeAsync(150);
    expect(fetchFilled).toHaveBeenCalledTimes(1);
    expect((fetchFilled.mock.calls[0] as unknown[])[1]).toMatchObject({ quote: "ab" });
    expect((store.get("about") as typeof about).hero.portrait).toEqual(picked);
  });

  it("asks for a fill-in when the page cannot be drawn", async () => {
    const { store, post, fetchFilled } = setup();
    store.register("about", about);
    store.subscribe(() => {});
    post(form());
    store.requestFill("about");
    await vi.advanceTimersByTimeAsync(150);
    expect(fetchFilled).toHaveBeenCalledTimes(1);
  });

  it("ignores a failed fill-in", async () => {
    const { store, post } = setup(vi.fn(async () => Promise.reject(new Error("offline"))));
    store.register("about", about);
    store.subscribe(() => {});
    post(form({ hero: { ...about.hero, portrait: 42, collage: [6] } }));
    const before = store.get("about");
    await vi.advanceTimersByTimeAsync(150);
    expect(store.get("about")).toEqual(before);
  });

  it("starts listening on first subscribe and stops on last unsubscribe", () => {
    const { store, listen, stop } = setup();
    expect(listen).not.toHaveBeenCalled();
    const a = store.subscribe(() => {});
    const b = store.subscribe(() => {});
    expect(listen).toHaveBeenCalledTimes(1);
    a();
    expect(stop).not.toHaveBeenCalled();
    b();
    expect(stop).toHaveBeenCalledTimes(1);
  });
});
