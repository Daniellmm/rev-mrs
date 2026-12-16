"use client";

import { useMemo } from "react";
import { NavbarView } from "@/components/views/NavbarView";
import type { EventItem, EventsContent } from "@/content/types";
import { toSiteSettings } from "@/lib/cms/map";
import { eventsMenuData } from "@/lib/events";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

type Events = { eventsContent: EventsContent; upcoming: EventItem[] };

function mapNavbar(siteDoc: P.SiteSetting, { eventsContent, upcoming }: Events) {
  const site = toSiteSettings(siteDoc);
  const eventsItem = site.nav.find((item) => item.menu === "events");
  return { site, eventsMenu: eventsItem && eventsMenuData(eventsItem, eventsContent, upcoming, site.timeZone) };
}

/** The navbar in the dashboard's Live Preview, following Site settings as they are typed. The events menu stays as fetched. */
export function NavbarLive({ siteDoc, ...events }: Events & { siteDoc: P.SiteSetting }) {
  const liveSite = useLiveGlobal("site-settings", siteDoc);
  const { eventsContent, upcoming } = events;
  const content = useLiveContent(["site-settings"], [liveSite, eventsContent, upcoming], () =>
    mapNavbar(liveSite, { eventsContent, upcoming }),
  );
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(
    () => mapNavbar(siteDoc, { eventsContent, upcoming }),
    [siteDoc, eventsContent, upcoming],
  );

  return (
    <LiveBoundary resetKey={content} fallback={<NavbarView {...first} />}>
      <NavbarView {...content} />
    </LiveBoundary>
  );
}
