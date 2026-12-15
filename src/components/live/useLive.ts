"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import { mapOrKeep, type LiveSlug } from "@/lib/cms/live";
import { createLiveStore, fetchFilledFromPayload, type LiveStore } from "@/lib/cms/live-store";

let store: LiveStore | null = null;

/** The one store for the page, made on first use in the browser. */
function liveStore(): LiveStore {
  if (!store) {
    store = createLiveStore({
      origin: window.location.origin,
      listen(cb) {
        const onMessage = (e: MessageEvent) => cb({ origin: e.origin, data: e.data });
        window.addEventListener("message", onMessage);
        return () => window.removeEventListener("message", onMessage);
      },
      fetchFilled: fetchFilledFromPayload,
    });
  }
  return store;
}

const noSubscribe = () => () => {};

/**
 * The page's document for `slug` as the dashboard's form has it, or `initial`
 * (the server's copy) until the form has sent something.
 */
export function useLiveGlobal<T>(slug: LiveSlug, initial: T): T {
  const browser = typeof window !== "undefined";
  if (browser) liveStore().register(slug, initial);
  return useSyncExternalStore(
    browser ? liveStore().subscribe : noSubscribe,
    () => (liveStore().get(slug) as T | undefined) ?? initial,
    () => initial,
  );
}

/**
 * Maps the live documents for the page (`inputs`, compared by identity). When a half-finished edit cannot be
 * mapped, it keeps the last content that worked and asks Payload to fill in
 * the pages' pictures, in case a new one is what was missing.
 */
export function useLiveContent<T>(slugs: LiveSlug[], inputs: unknown[], map: () => T): T {
  const [state, setState] = useState(() => ({ inputs, ...mapOrKeep(map, undefined) }));
  let { value, failed } = state;
  if (inputs.length !== state.inputs.length || inputs.some((v, i) => v !== state.inputs[i])) {
    // New documents: map them now, keeping the last good content if they cannot be drawn.
    ({ value, failed } = mapOrKeep(map, state.value));
    setState({ inputs, value, failed });
  }
  const key = slugs.join(",");

  useEffect(() => {
    if (failed) for (const slug of key.split(",")) liveStore().requestFill(slug as LiveSlug);
  }, [failed, key]);

  return value;
}
