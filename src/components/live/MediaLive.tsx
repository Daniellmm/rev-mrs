"use client";

import { useMemo } from "react";
import { MediaView } from "@/components/views/MediaView";
import type { MediaLibrary } from "@/content/types";
import { toMediaPage } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

/** The Media page in the dashboard's Live Preview, following the form as it is typed. */
export function MediaLive({ mediaDoc, library }: { mediaDoc: P.MediaPage; library: MediaLibrary }) {
  const liveMedia = useLiveGlobal("media-page", mediaDoc);
  const content = useLiveContent(["media-page"], [liveMedia], () => toMediaPage(liveMedia));
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(() => toMediaPage(mediaDoc), [mediaDoc]);

  return (
    <LiveBoundary resetKey={content} fallback={<MediaView content={first} library={library} />}>
      <MediaView content={content} library={library} />
    </LiveBoundary>
  );
}
