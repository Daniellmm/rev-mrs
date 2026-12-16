"use client";

import { useMemo } from "react";
import { EventsView } from "@/components/views/EventsView";
import type { EventItem, EventProgramme } from "@/content/types";
import { toEventsContent, toPageIntro } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

type Props = { eventsDoc: P.EventsPage; upcoming: EventItem[]; programmes: EventProgramme[]; timeZone: string };

/**
 * The Events page in the dashboard's Live Preview, following the form as it is typed. The dates
 * and programmes come from the server and refresh after each autosave.
 */
export function EventsLive({ eventsDoc, upcoming, programmes, timeZone }: Props) {
  const liveEvents = useLiveGlobal("events-page", eventsDoc);
  const page = useLiveContent(["events-page"], [liveEvents], () => ({ intro: toPageIntro(liveEvents), content: toEventsContent(liveEvents) }));
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(() => ({ intro: toPageIntro(eventsDoc), content: toEventsContent(eventsDoc) }), [eventsDoc]);
  const rest = { upcoming, programmes, timeZone };

  return (
    <LiveBoundary resetKey={page} fallback={<EventsView {...first} {...rest} />}>
      <EventsView {...page} {...rest} />
    </LiveBoundary>
  );
}
