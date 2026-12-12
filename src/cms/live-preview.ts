import type { RootLivePreviewConfig } from "payload";
import { type PreviewSlug, previewPathFor, previewUrl } from "@/lib/cms/preview";

/**
 * The real page beside the form while editing (live preview spec §3.1). It frames the same
 * `/next/preview` route as the Preview button, for the same page, so the two never disagree.
 * After each save the dashboard tells the page, which refreshes (`LivePreviewRefresh`).
 */
export const livePreview: RootLivePreviewConfig = {
  collections: ["shop-items", "event-programmes", "event-dates", "video-edits", "audio-messages"],
  globals: ["home", "about", "contact", "events-page", "shop-page", "media-page", "site-settings", "word-for-today"],
  url: ({ data, collectionConfig, globalConfig }) => {
    const slug = (collectionConfig ?? globalConfig)?.slug as PreviewSlug;
    return previewUrl(previewPathFor(slug, { slug: typeof data?.slug === "string" ? data.slug : null }));
  },
  breakpoints: [
    { name: "phone", label: "Phone", width: 375, height: 667 },
    { name: "tablet", label: "Tablet", width: 768, height: 1024 },
    { name: "desktop", label: "Desktop", width: 1440, height: 900 },
  ],
  openByDefault: true,
};
