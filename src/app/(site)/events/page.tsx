import type { Metadata } from "next";
import { EventsLive } from "@/components/live/EventsLive";
import { EventsView } from "@/components/views/EventsView";
import { getPageIntro } from "@/lib/content";
import { getLiveGlobal } from "@/lib/live-content";

export const metadata: Metadata = { title: "Events" };

export default async function EventsPage() {
  const [intro, eventsDoc] = await Promise.all([getPageIntro("events"), getLiveGlobal("events-page")]);
  // In Draft Mode the page follows the dashboard's form; visitors get the same view, drawn here.
  if (eventsDoc) return <EventsLive eventsDoc={eventsDoc} />;
  return <EventsView intro={intro} />;
}
