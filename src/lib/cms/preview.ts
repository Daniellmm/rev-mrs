/** The dashboard's Preview button and the route it opens (spec §3.4). */

/**
 * The path to redirect to, or `null` unless it stays on this site. Resolving it as a browser
 * would is what catches `//evil.com` and `/\evil.com`, which a "starts with /" test lets through.
 */
export function safeRedirectPath(path: string | null, requestUrl: string): string | null {
  if (!path) return null;
  let url: URL;
  try {
    url = new URL(path, requestUrl);
  } catch {
    return null;
  }
  if (url.origin !== new URL(requestUrl).origin) return null;
  return url.pathname + url.search + url.hash;
}

/** The link the dashboard opens: it turns on Draft Mode, then shows `path`. */
export function previewUrl(path: string): string {
  return `/next/preview?path=${encodeURIComponent(path)}`;
}

/** The page that shows each global and each collection other than Images and Users. */
const PAGE_PATHS = {
  home: "/",
  "site-settings": "/",
  "word-for-today": "/",
  "event-dates": "/",
  about: "/about",
  contact: "/contact",
  "events-page": "/events",
  "shop-page": "/shop",
  "media-page": "/media",
  "video-edits": "/media",
  "audio-messages": "/media",
} as const;

export type PreviewSlug = keyof typeof PAGE_PATHS | "shop-items" | "event-programmes";

/** Items and programmes open at their own page, or at their list until they have a slug. */
export function previewPathFor(slug: PreviewSlug, doc?: { slug?: string | null }): string {
  if (slug === "shop-items") return doc?.slug ? `/shop/${doc.slug}` : "/shop";
  if (slug === "event-programmes") return doc?.slug ? `/events/${doc.slug}` : "/events";
  return PAGE_PATHS[slug];
}

/** A collection's or global's `admin.preview`: the Preview button's link for the document. */
export function adminPreview(slug: PreviewSlug): (doc: Record<string, unknown>) => string {
  return (doc) => previewUrl(previewPathFor(slug, { slug: typeof doc.slug === "string" ? doc.slug : null }));
}
