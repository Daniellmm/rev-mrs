import type { Metadata } from "next";
import { EventsLive } from "@/components/live/EventsLive";
import { EventsView } from "@/components/views/EventsView";
import { getEventProgrammes, getEventsContent, getPageIntro, getSiteSettings } from "@/lib/content";
import { getLiveGlobal } from "@/lib/live-content";
import { getUpcomingEvents } from "@/lib/upcoming-events";

export const metadata: Metadata = { title: "Events" };

export default async function EventsPage() {
  const [intro, content, upcoming, programmes, site, eventsDoc] = await Promise.all([
    getPageIntro("events"),
    getEventsContent(),
    getUpcomingEvents(),
    getEventProgrammes(),
    getSiteSettings(),
    getLiveGlobal("events-page"),
  ]);
  const rest = { upcoming, programmes, timeZone: site.timeZone };
  // In Draft Mode the page follows the dashboard's form; visitors get the same view, drawn here.
  if (eventsDoc) return <EventsLive eventsDoc={eventsDoc} {...rest} />;
  return <EventsView intro={intro} content={content} {...rest} />;
}
