import { NavbarLive } from "@/components/live/NavbarLive";
import { NavbarView } from "@/components/views/NavbarView";
import { getEventProgrammes, getEventsContent, getSiteSettings } from "@/lib/content";
import { eventsMenuData } from "@/lib/events";
import { getLiveGlobal } from "@/lib/live-content";
import { getNextEvent } from "@/lib/upcoming-events";

/** Fetches what the navbar shows; in Draft Mode it follows Site settings in the dashboard as they are typed. */
export async function Navbar() {
  const [site, eventsContent, programmes, nextEvent, siteDoc] = await Promise.all([
    getSiteSettings(),
    getEventsContent(),
    getEventProgrammes(),
    getNextEvent(),
    getLiveGlobal("site-settings"),
  ]);
  if (siteDoc) return <NavbarLive siteDoc={siteDoc} eventsContent={eventsContent} programmes={programmes} nextEvent={nextEvent} />;
  const eventsItem = site.nav.find((item) => item.menu === "events");
  const eventsMenu = eventsItem && eventsMenuData(eventsItem, eventsContent, programmes, nextEvent, site.timeZone);
  return <NavbarView site={site} eventsMenu={eventsMenu} />;
}
