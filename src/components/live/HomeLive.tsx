"use client";

import { useMemo } from "react";
import { HomeView } from "@/components/views/HomeView";
import type { EventItem } from "@/content/types";
import { toHome, toSiteSettings, toSocialLinks, toTeachings, toWordForToday } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

function mapHome(homeDoc: P.Home, wordDoc: P.WordForToday, siteDoc: P.SiteSetting) {
  const site = toSiteSettings(siteDoc);
  return {
    home: toHome(homeDoc),
    teachings: toTeachings(homeDoc, true),
    word: toWordForToday(wordDoc),
    socialLinks: toSocialLinks(siteDoc),
    fullName: site.fullName,
    timeZone: site.timeZone,
  };
}

/** The Home page in the dashboard's Live Preview, following Home, Word for Today and Site settings as they are typed. */
export function HomeLive({
  homeDoc,
  wordDoc,
  siteDoc,
  nextEvent,
}: {
  homeDoc: P.Home;
  wordDoc: P.WordForToday;
  siteDoc: P.SiteSetting;
  nextEvent: EventItem | null;
}) {
  const liveHome = useLiveGlobal("home", homeDoc);
  const liveWord = useLiveGlobal("word-for-today", wordDoc);
  const liveSite = useLiveGlobal("site-settings", siteDoc);
  const content = useLiveContent(["home", "word-for-today", "site-settings"], [liveHome, liveWord, liveSite], () =>
    mapHome(liveHome, liveWord, liveSite),
  );
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(() => mapHome(homeDoc, wordDoc, siteDoc), [homeDoc, wordDoc, siteDoc]);

  return (
    <LiveBoundary resetKey={content} fallback={<HomeView {...first} nextEvent={nextEvent} />}>
      <HomeView {...content} nextEvent={nextEvent} />
    </LiveBoundary>
  );
}
