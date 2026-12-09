import Link from "next/link";
import { Suspense } from "react";
import type { EventItem, EventProgramme, EventsContent, MainNavItem } from "@/content/types";
import { getEventProgrammes, getEventsContent, getSiteSettings } from "@/lib/content";
import { eventHref, formatEventDate, programmeHref } from "@/lib/events";
import { getNextEvent } from "@/lib/next-event";
import { Wordmark } from "@/components/ui/Wordmark";
import { EventsMenu, type EventsMenuData } from "./EventsMenu";
import { MobileMenu } from "./MobileMenu";
import { NavActiveMarker } from "./NavActiveMarker";
import { NAV_LIQUID, NAV_PILL } from "./nav-styles";

/** What both the desktop mega menu and the mobile drawer show under Events. */
function eventsMenuData(
  item: MainNavItem,
  content: EventsContent,
  programmes: EventProgramme[],
  next: EventItem | null,
  timeZone: string,
): EventsMenuData {
  return {
    label: item.label,
    href: item.href,
    gatherings: content.menu.gatherings,
    nextLabel: content.menu.next,
    all: content.menu.all,
    programmes: programmes.map(({ slug, title, short, blurb }) => ({ href: programmeHref(slug), title, short, blurb })),
    next: next && {
      href: eventHref(next),
      title: next.title,
      startsAt: next.startsAt,
      date: formatEventDate(next.startsAt, timeZone),
      location: next.location,
      image: next.image,
    },
  };
}

/**
 * Floating glass bar: wordmark on the left, links on the right. A capsule on desktop, a
 * rounded card below `lg` (where the links move into the MobileMenu drawer). It stays in
 * place while scrolling. Events opens a mega menu (EventsMenu) that hangs below the bar.
 */
export async function Navbar() {
  const [site, eventsContent, programmes, nextEvent] = await Promise.all([
    getSiteSettings(),
    getEventsContent(),
    getEventProgrammes(),
    getNextEvent(),
  ]);
  const eventsItem = site.nav.find((item) => item.menu === "events");
  const eventsMenu = eventsItem && eventsMenuData(eventsItem, eventsContent, programmes, nextEvent, site.timeZone);

  return (
    <header className="pointer-events-none fixed inset-x-0 top-3 z-50 flex justify-center px-[5%] text-paper">
      <div className="pointer-events-auto relative flex w-full max-w-[1320px] items-center justify-between gap-6 rounded-2xl border border-paper/25 bg-ink/75 px-4 py-2.5 shadow-[inset_0_0_10px_rgba(255,255,255,0.3)] backdrop-blur-md lg:rounded-full lg:px-8 lg:py-3">
        <Link href="/" aria-label="Rev. Stella, home" className="rounded-md">
          <Wordmark size="nav" wordmark={site.wordmark} />
        </Link>

        <nav aria-label="Main" className="hidden lg:block">
          <ul className="flex items-center gap-4 xl:gap-6">
            {site.nav.map((item) =>
              item.menu === "events" && eventsMenu ? (
                <EventsMenu key={item.href} menu={eventsMenu} />
              ) : (
                <li key={item.href}>
                  <Link href={item.href} className={`${NAV_PILL} inline-flex px-4 py-2 text-[15px]`}>
                    <span aria-hidden="true" className={NAV_LIQUID} />
                    {item.label}
                    <Suspense fallback={null}>
                      <NavActiveMarker href={item.href} />
                    </Suspense>
                  </Link>
                </li>
              ),
            )}
          </ul>
        </nav>

        <div className="lg:hidden">
          <MobileMenu nav={site.nav} wordmark={site.wordmark} events={eventsMenu} />
        </div>
      </div>
    </header>
  );
}
