"use client";

import { useMemo } from "react";
import { NavbarView } from "@/components/views/NavbarView";
import type { EventItem, EventProgramme, EventsContent } from "@/content/types";
import { toSiteSettings } from "@/lib/cms/map";
import { eventsMenuData } from "@/lib/events";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

type Events = { eventsContent: EventsContent; programmes: EventProgramme[]; nextEvent: EventItem | null };

function mapNavbar(siteDoc: P.SiteSetting, { eventsContent, programmes, nextEvent }: Events) {
  const site = toSiteSettings(siteDoc);
  const eventsItem = site.nav.find((item) => item.menu === "events");
  return { site, eventsMenu: eventsItem && eventsMenuData(eventsItem, eventsContent, programmes, nextEvent, site.timeZone) };
}

/** The navbar in the dashboard's Live Preview, following Site settings as they are typed. The events menu stays as fetched. */
export function NavbarLive({ siteDoc, ...events }: Events & { siteDoc: P.SiteSetting }) {
  const liveSite = useLiveGlobal("site-settings", siteDoc);
  const { eventsContent, programmes, nextEvent } = events;
  const content = useLiveContent(["site-settings"], [liveSite, eventsContent, programmes, nextEvent], () =>
    mapNavbar(liveSite, { eventsContent, programmes, nextEvent }),
  );
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(
    () => mapNavbar(siteDoc, { eventsContent, programmes, nextEvent }),
    [siteDoc, eventsContent, programmes, nextEvent],
  );

  return (
    <LiveBoundary resetKey={content} fallback={<NavbarView {...first} />}>
      <NavbarView {...content} />
    </LiveBoundary>
  );
}
