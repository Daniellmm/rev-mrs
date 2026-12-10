import type { Payload } from "payload";

/**
 * Payload's Local API. Payload and the config load on the first call, so modules that import
 * this (such as `media.ts`, which unit tests import) don't load Payload in unit tests.
 */
export async function getCms(): Promise<Payload> {
  const [{ getPayload }, { default: config }] = await Promise.all([import("payload"), import("@payload-config")]);
  return getPayload({ config });
}
