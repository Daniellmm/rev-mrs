/**
 * Plain functions behind the instant live preview: reading the dashboard's
 * messages, and turning its form data (pictures and links as bare ids) back
 * into documents shaped like the ones the page loaded.
 */

export const LIVE_SLUGS = [
  "home",
  "about",
  "contact",
  "events-page",
  "shop-page",
  "media-page",
  "site-settings",
  "word-for-today",
] as const;

export type LiveSlug = (typeof LIVE_SLUGS)[number];
/** `externallyUpdated`: a picture or item was changed in its own drawer, so its known copy is stale. */
export type LiveMessage = { slug: LiveSlug; data: Record<string, unknown>; externallyUpdated?: true };

/** Populated objects seen so far, keyed by `"<path without indexes>|<id>"` (or `|<relationTo>:<id>`). */
export type Populated = Map<string, Record<string, unknown>>;

type Obj = Record<string, unknown>;

const isObj = (v: unknown): v is Obj => typeof v === "object" && v !== null && !Array.isArray(v);
const isId = (v: unknown): v is number | string => typeof v === "number" || typeof v === "string";
const join = (path: string, key: string) => (path ? `${path}.${key}` : key);
const pathOf = (key: string) => key.slice(0, key.lastIndexOf("|"));

/** The dashboard's message for one of the 8 pages, or null for anything else. */
export function readLiveMessage(event: { origin: string; data: unknown }, origin: string): LiveMessage | null {
  if (event.origin !== origin) return null;
  const d = event.data;
  if (!isObj(d) || d.type !== "payload-live-preview") return null;
  if (d.collectionSlug) return null;
  if (typeof d.globalSlug !== "string" || !(LIVE_SLUGS as readonly string[]).includes(d.globalSlug)) return null;
  if (!isObj(d.data)) return null;
  const msg: LiveMessage = { slug: d.globalSlug as LiveSlug, data: d.data };
  if (d.externallyUpdatedRelationship) msg.externallyUpdated = true;
  return msg;
}

/** Remembers every populated object in `doc` (below the root) under its path and id. */
export function recordPopulated(doc: unknown, into: Populated, path = ""): void {
  if (Array.isArray(doc)) {
    for (const v of doc) recordPopulated(v, into, path);
    return;
  }
  if (!isObj(doc)) return;
  if (path && isId(doc.id)) into.set(`${path}|${doc.id}`, doc);
  if (path && typeof doc.relationTo === "string" && isObj(doc.value) && isId(doc.value.id)) {
    into.set(`${path}|${doc.relationTo}:${doc.value.id}`, doc.value);
  }
  for (const [k, v] of Object.entries(doc)) recordPopulated(v, into, join(path, k));
}

/** What sits in `doc` at `path` (path with indexes), if anything. */
function at(doc: unknown, path: string[]): unknown {
  let cur = doc;
  for (const key of path) {
    if (Array.isArray(cur)) cur = cur[Number(key)];
    else if (isObj(cur)) cur = cur[key];
    else return undefined;
  }
  return cur;
}

/** An object with this id at the same index-free path in `doc`. */
function findById(doc: unknown, path: string[], id: number | string): unknown {
  if (Array.isArray(doc)) {
    for (const v of doc) {
      const hit = findById(v, path, id);
      if (hit !== undefined) return hit;
    }
    return undefined;
  }
  if (path.length === 0) return isObj(doc) && doc.id === id ? doc : undefined;
  if (!isObj(doc)) return undefined;
  return findById(doc[path[0]], path.slice(1), id);
}

/**
 * Replaces each bare id in the form data with the object recorded for it.
 * Ids not seen yet are listed in `unknown`; their spot keeps what `previous`
 * held there (the same id at the same path, else the same position) so a
 * picture never blinks to nothing.
 */
export function resolveLive(data: unknown, populated: Populated, previous: unknown): { doc: unknown; unknown: string[] } {
  const known = new Set<string>();
  for (const key of populated.keys()) known.add(pathOf(key));
  const unknown: string[] = [];

  const keep = (indexed: string[], plain: string, id: number | string, bare: unknown) => {
    const same = findById(previous, plain ? plain.split(".") : [], id);
    if (same !== undefined) return same;
    const there = at(previous, indexed);
    return there !== undefined && !isId(there) ? there : bare;
  };

  const walk = (v: unknown, indexed: string[], plain: string): unknown => {
    if (Array.isArray(v)) return v.map((x, i) => walk(x, [...indexed, String(i)], plain));
    if (isId(v) && known.has(plain)) {
      const hit = populated.get(`${plain}|${v}`);
      if (hit) return hit;
      unknown.push(`${plain}|${v}`);
      return keep(indexed, plain, v, v);
    }
    if (isObj(v)) {
      if (typeof v.relationTo === "string" && isId(v.value) && known.has(plain)) {
        const hit = populated.get(`${plain}|${v.relationTo}:${v.value}`);
        if (hit) return { ...v, value: hit };
        unknown.push(`${plain}|${v.relationTo}:${v.value}`);
        const there = at(previous, indexed);
        return isObj(there) ? there : v;
      }
      return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x, [...indexed, k], join(plain, k))]));
    }
    return v;
  };

  return { doc: walk(data, [], ""), unknown };
}

/**
 * Maps live data for the page, or keeps the last version that worked when a
 * half-finished edit cannot be drawn. With nothing to keep, the error stands.
 */
export function mapOrKeep<T>(map: () => T, previous: T | undefined): { value: T; failed: boolean } {
  try {
    return { value: map(), failed: false };
  } catch (error) {
    if (previous === undefined) throw error;
    return { value: previous, failed: true };
  }
}

export type Remapped<T> = { inputs: unknown[]; value: T; failed: boolean; failures: number };

/**
 * Maps new documents (`inputs`, compared by identity) with `mapOrKeep`. Every
 * failed mapping adds to `failures`, so each one can ask for a fill-in.
 * The same documents give back the same state.
 */
export function remap<T>(state: Remapped<T> | undefined, inputs: unknown[], map: () => T): Remapped<T> {
  if (state && inputs.length === state.inputs.length && inputs.every((v, i) => v === state.inputs[i])) return state;
  const { value, failed } = mapOrKeep(map, state?.value);
  return { inputs, value, failed, failures: (state?.failures ?? 0) + (failed ? 1 : 0) };
}
