import path from "node:path";

/**
 * For comparing content read from Payload with the seed data: every image becomes
 * `{ src: <file name>, alt }`, and every other `src` (audio) its file name. Uploads are served
 * from new URLs under their original file names, with sizes and focus points added.
 */
export function normalize<T>(value: T): T {
  return normalizeValue(value) as T;
}

function normalizeValue(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(normalizeValue);
  if (!value || typeof value !== "object") return value;
  const record = value as Record<string, unknown>;
  if (typeof record.src === "string") {
    const src = path.posix.basename(record.src);
    if (typeof record.alt === "string") return { src, alt: record.alt };
    return { ...mapValues(record), src };
  }
  return mapValues(record);
}

function mapValues(record: Record<string, unknown>): Record<string, unknown> {
  return Object.fromEntries(Object.entries(record).map(([key, item]) => [key, normalizeValue(item)]));
}
