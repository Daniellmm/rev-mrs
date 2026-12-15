"use client";

import { useMemo } from "react";
import { EventsView } from "@/components/views/EventsView";
import { toPageIntro } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

/** The Events page in the dashboard's Live Preview, following the form as it is typed. */
export function EventsLive({ eventsDoc }: { eventsDoc: P.EventsPage }) {
  const liveEvents = useLiveGlobal("events-page", eventsDoc);
  const intro = useLiveContent(["events-page"], [liveEvents], () => toPageIntro(liveEvents));
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(() => toPageIntro(eventsDoc), [eventsDoc]);

  return (
    <LiveBoundary resetKey={intro} fallback={<EventsView intro={first} />}>
      <EventsView intro={intro} />
    </LiveBoundary>
  );
}
