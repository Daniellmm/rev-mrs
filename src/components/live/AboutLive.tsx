"use client";

import { useMemo } from "react";
import { AboutView } from "@/components/views/AboutView";
import { toAbout, toSiteSettings } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

/** The About page in the dashboard's Live Preview, following the form as it is typed. */
export function AboutLive({ aboutDoc, books, siteDoc }: { aboutDoc: P.About; books: P.ShopItem[]; siteDoc: P.SiteSetting }) {
  const liveAbout = useLiveGlobal("about", aboutDoc);
  const liveSite = useLiveGlobal("site-settings", siteDoc);
  const content = useLiveContent(["about", "site-settings"], [liveAbout, liveSite, books], () => ({
    about: toAbout(liveAbout, books, true),
    wordmark: toSiteSettings(liveSite).wordmark,
  }));
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(
    () => ({ about: toAbout(aboutDoc, books, true), wordmark: toSiteSettings(siteDoc).wordmark }),
    [aboutDoc, siteDoc, books],
  );

  return (
    <LiveBoundary resetKey={content} fallback={<AboutView {...first} />}>
      <AboutView {...content} />
    </LiveBoundary>
  );
}
