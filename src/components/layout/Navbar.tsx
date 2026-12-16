import { NavbarLive } from "@/components/live/NavbarLive";
import { NavbarView } from "@/components/views/NavbarView";
import { getEventsContent, getSiteSettings } from "@/lib/content";
import { eventsMenuData } from "@/lib/events";
import { getLiveGlobal } from "@/lib/live-content";
import { getUpcomingEvents } from "@/lib/upcoming-events";

/** Fetches what the navbar shows; in Draft Mode it follows Site settings in the dashboard as they are typed. */
export async function Navbar() {
  const [site, eventsContent, upcoming, siteDoc] = await Promise.all([
    getSiteSettings(),
    getEventsContent(),
    getUpcomingEvents(),
    getLiveGlobal("site-settings"),
  ]);
  if (siteDoc) return <NavbarLive siteDoc={siteDoc} eventsContent={eventsContent} upcoming={upcoming} />;
  const eventsItem = site.nav.find((item) => item.menu === "events");
  const eventsMenu = eventsItem && eventsMenuData(eventsItem, eventsContent, upcoming, site.timeZone);
  return <NavbarView site={site} eventsMenu={eventsMenu} />;
}
