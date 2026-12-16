"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import type { MainNavItem, SiteSettings } from "@/content/types";
import { Wordmark } from "@/components/ui/Wordmark";
import { gsap } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";
import type { EventsMenuData } from "./EventsMenu";
import { NavActiveMarker } from "./NavActiveMarker";
import { NAV_LIQUID, NAV_PILL } from "./nav-styles";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Controls Tab can reach: not the ones inside a collapsed (inert) group. */
function focusables(panel: HTMLElement): HTMLElement[] {
  return [...panel.querySelectorAll<HTMLElement>(FOCUSABLE)].filter((el) => !el.closest("[inert]"));
}

/**
 * Events in the drawer: a button that opens the events coming up and "All events" below it, instead of
 * going straight to /events. The list grows open (instantly under reduced motion) and is inert
 * while closed, so Tab skips it.
 */
function EventsGroup({ events, onNavigate }: { events: EventsMenuData; onNavigate: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const listId = useId();

  return (
    <>
      <button
        type="button"
        aria-expanded={expanded}
        aria-controls={listId}
        onClick={() => setExpanded((value) => !value)}
        className={`${NAV_PILL} flex w-full items-center justify-between px-4 py-3 text-lg aria-expanded:text-paper`}
      >
        <span aria-hidden="true" className={NAV_LIQUID} />
        {events.label}
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-4 w-4 transition-transform duration-300 group-aria-expanded:rotate-180" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M6 9l6 6 6-6" />
        </svg>
        <Suspense fallback={null}>
          <NavActiveMarker href={events.href} />
        </Suspense>
      </button>
      <div
        id={listId}
        inert={!expanded}
        className={`grid transition-[grid-template-rows] duration-300 ease-out motion-reduce:transition-none ${
          expanded ? "grid-rows-[1fr]" : "grid-rows-[0fr]"
        }`}
      >
        <div className="min-h-0 overflow-hidden">
          <ul className="space-y-1 pl-4 pt-1">
            {[...(events.next ? [{ title: events.next.title, startsAt: events.next.startsAt, date: events.next.date }] : []), ...events.upcoming].map((event) => (
              <li key={`${event.startsAt}-${event.title}`}>
                <Link
                  href={events.href}
                  onClick={onNavigate}
                  className="flex flex-col rounded-2xl px-4 py-2 font-sans text-base text-paper/70 transition-colors hover:text-paper focus-visible:text-paper"
                >
                  {event.title}
                  <time dateTime={event.startsAt} className="text-sm text-paper/50">
                    {event.date}
                  </time>
                </Link>
              </li>
            ))}
            <li>
              <Link
                href={events.all.href}
                onClick={onNavigate}
                className="flex items-center gap-2 rounded-full px-4 py-2 font-sans text-base font-semibold text-paper/85 transition-colors hover:text-paper focus-visible:text-paper"
              >
                {events.all.label}
                <span aria-hidden="true">→</span>
              </Link>
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}

/**
 * Drawer that slides in from the left below `lg`, over a dimmed, blurred page.
 * Rendered in a portal: the navbar's backdrop-filter would otherwise become the
 * containing block for the fixed drawer and trap it inside the bar.
 */
export function MobileMenu({
  nav,
  wordmark,
  events,
}: {
  nav: MainNavItem[];
  wordmark: SiteSettings["wordmark"];
  /** When set, the Events item opens into this list. */
  events?: EventsMenuData;
}) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();
  const lenis = useSmoothScroll();

  /** Slides the drawer out (instantly under reduced motion), then unmounts it. */
  const close = useCallback((returnFocus = true) => {
    const finish = () => {
      setOpen(false);
      if (returnFocus) triggerRef.current?.focus();
    };
    const panel = panelRef.current;
    if (!panel || !window.matchMedia(MOTION_OK).matches) {
      finish();
      return;
    }
    gsap.to(backdropRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(panel, { xPercent: -100, duration: 0.3, ease: "power2.in", onComplete: finish });
  }, []);

  useEffect(() => {
    if (!open) return;
    const panel = panelRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    if (panel) focusables(panel)[0]?.focus();

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(backdropRef.current, { opacity: 0, duration: 0.3, ease: "power2.out" });
      gsap.from(panel, { xPercent: -100, duration: 0.3, ease: "power2.out" });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !panel) return;
      const items = focusables(panel);
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
      mm.revert();
    };
  }, [open, close, lenis]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label="Open menu"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={() => setOpen(true)}
        className="flex h-10 w-10 items-center justify-center rounded-full text-paper transition-colors hover:text-paper/80"
      >
        <svg aria-hidden="true" viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
          <path d="M4 7h16M4 12h16M4 17h16" />
        </svg>
      </button>

      {open &&
        createPortal(
          <>
            <div
              ref={backdropRef}
              aria-hidden="true"
              onClick={() => close()}
              className="fixed inset-0 z-[60] bg-ink/50 backdrop-blur-sm"
            />
            <div
              ref={panelRef}
              id={dialogId}
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
              className="fixed inset-y-0 left-0 z-[70] flex w-80 max-w-[80vw] flex-col overflow-y-auto border-r border-paper/20 bg-black text-paper"
            >
              <div className="flex items-center justify-between border-b border-paper/10 px-6 py-5">
                <Wordmark size="nav" wordmark={wordmark} />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => close()}
                  className="flex h-10 w-10 items-center justify-center rounded-full transition-colors hover:text-paper/80"
                >
                  <svg aria-hidden="true" viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M6 6l12 12M18 6L6 18" />
                  </svg>
                </button>
              </div>

              <nav aria-label="Mobile" className="px-6 pt-6">
                <ul className="space-y-2">
                  {nav.map((item) => (
                    <li key={item.href}>
                      {item.menu === "events" && events ? (
                        <EventsGroup events={events} onNavigate={() => close(false)} />
                      ) : (
                        <Link href={item.href} onClick={() => close(false)} className={`${NAV_PILL} flex px-4 py-3 text-lg`}>
                          <span aria-hidden="true" className={NAV_LIQUID} />
                          {item.label}
                          <Suspense fallback={null}>
                            <NavActiveMarker href={item.href} />
                          </Suspense>
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </nav>
            </div>
          </>,
          document.body,
        )}
    </>
  );
}
