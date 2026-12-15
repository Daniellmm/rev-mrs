/**
 * Keeps the dashboard's latest form data for each page and the documents
 * resolved from it. Pictures it has not seen are filled in by Payload in the
 * background. Browser parts (the message listener, fetch) are passed in so
 * this can be tested without a browser.
 */
import { readLiveMessage, recordPopulated, resolveLive, type LiveSlug, type Populated } from "./live";

export type LiveStoreDeps = {
  origin: string;
  listen(cb: (e: { origin: string; data: unknown }) => void): () => void;
  fetchFilled(slug: LiveSlug, data: Record<string, unknown>): Promise<unknown>;
  delayMs?: number;
};

export interface LiveStore {
  register(slug: LiveSlug, initialDoc: unknown): void;
  get(slug: LiveSlug): unknown | undefined;
  subscribe(cb: () => void): () => void;
  requestFill(slug: LiveSlug): void;
}

type Entry = {
  populated: Populated;
  /** Every initial doc registered so far: each wrapper on the page holds its own copy. */
  seen: WeakSet<object>;
  initial?: unknown;
  live?: unknown;
  data?: Record<string, unknown>;
  timer?: ReturnType<typeof setTimeout>;
};

/** Asks Payload to fill in the form data's pictures and links, as its own live preview does. */
export async function fetchFilledFromPayload(slug: LiveSlug, data: Record<string, unknown>): Promise<unknown> {
  const res = await fetch(`/api/globals/${slug}`, {
    method: "POST",
    credentials: "include",
    headers: { "Content-Type": "application/json", "X-Payload-HTTP-Method-Override": "GET" },
    body: JSON.stringify({ data, depth: 2, draft: true }),
  });
  if (!res.ok) throw new Error(`Fill-in for ${slug} failed: ${res.status}`);
  return res.json();
}

export function createLiveStore(deps: LiveStoreDeps): LiveStore {
  const delay = deps.delayMs ?? 150;
  const entries = new Map<LiveSlug, Entry>();
  const subscribers = new Set<() => void>();
  let stop: (() => void) | null = null;

  const entry = (slug: LiveSlug) => {
    let e = entries.get(slug);
    if (!e) entries.set(slug, (e = { populated: new Map(), seen: new WeakSet() }));
    return e;
  };
  const notify = () => subscribers.forEach((cb) => cb());

  const resolve = (slug: LiveSlug) => {
    const e = entry(slug);
    if (!e.data) return [];
    const { doc, unknown } = resolveLive(e.data, e.populated, e.live ?? e.initial);
    e.live = doc;
    return unknown;
  };

  const requestFill = (slug: LiveSlug) => {
    const e = entry(slug);
    if (!e.data) return;
    clearTimeout(e.timer);
    e.timer = setTimeout(() => {
      const data = e.data;
      if (!data) return;
      deps
        .fetchFilled(slug, data)
        .then((filled) => {
          recordPopulated(filled, e.populated);
          resolve(slug);
          notify();
        })
        // A failed fill-in leaves the spot as it was; the autosave refresh corrects it.
        .catch(() => {});
    }, delay);
  };

  const onMessage = (event: { origin: string; data: unknown }) => {
    const msg = readLiveMessage(event, deps.origin);
    if (!msg) return;
    entry(msg.slug).data = msg.data;
    if (resolve(msg.slug).length > 0 || msg.externallyUpdated) requestFill(msg.slug);
    notify();
  };

  return {
    register(slug, initialDoc) {
      const e = entry(slug);
      if (e.initial === initialDoc || (typeof initialDoc === "object" && initialDoc !== null && e.seen.has(initialDoc))) return;
      if (typeof initialDoc === "object" && initialDoc !== null) e.seen.add(initialDoc);
      recordPopulated(initialDoc, e.populated);
      e.initial = initialDoc;
      // A newer server copy (the autosave refresh) may hold pictures the form's ids were waiting for.
      // Registering happens while React renders, so subscribers hear of it just after.
      if (e.data) {
        resolve(slug);
        queueMicrotask(notify);
      }
    },
    get: (slug) => entries.get(slug)?.live,
    subscribe(cb) {
      subscribers.add(cb);
      if (!stop) stop = deps.listen(onMessage);
      return () => {
        subscribers.delete(cb);
        if (subscribers.size === 0 && stop) {
          stop();
          stop = null;
        }
      };
    },
    requestFill,
  };
}
