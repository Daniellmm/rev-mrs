"use client";

import Link from "next/link";
import {
  Suspense,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
  type FocusEvent,
  type MouseEvent,
  type PointerEvent,
} from "react";
import type { ImageAsset, NavItem } from "@/content/types";
import { Photo } from "@/components/ui/Photo";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { NavActiveMarker } from "./NavActiveMarker";
import { NAV_LIQUID, NAV_PILL } from "./nav-styles";

export type EventsMenuProgramme = { href: string; title: string; short?: string; blurb: string };

export type EventsMenuNext = {
  href: string;
  title: string;
  /** ISO 8601, for <time>. */
  startsAt: string;
  /** Already formatted in the site's time zone. */
  date: string;
  location: string;
  image: ImageAsset;
};

/** Everything both menus need, built on the server (Navbar). */
export type EventsMenuData = {
  label: string;
  href: string;
  gatherings: string;
  nextLabel: string;
  all: NavItem;
  programmes: EventsMenuProgramme[];
  next: EventsMenuNext | null;
};

/** A short wait before hover opens it, so sweeping across the bar doesn't flash it open. */
const OPEN_DELAY = 80;
/** Time to cross from the button down into the panel before hover closes it. */
const CLOSE_DELAY = 200;

/**
 * Drops in from just above; under reduced motion it only fades. Its top padding and a `before:` strip
 * over the bar's bottom padding are a bridge: the mouse stays "inside" on its way from the button down
 * to the panel, so hover doesn't close it on the way.
 */
const PANEL =
  "absolute inset-x-0 top-full origin-top pt-3 before:absolute before:inset-x-0 before:-top-3 before:h-3 transition-[opacity,translate,scale,visibility] motion-reduce:transition-[opacity,visibility]";
const PANEL_OPEN = "visible opacity-100 duration-200 ease-out";
const PANEL_CLOSED =
  "invisible opacity-0 -translate-y-2 scale-[0.98] duration-150 ease-in motion-reduce:translate-y-0 motion-reduce:scale-100";

function Chevron({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-3.5 w-3.5 ${className}`} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

function Arrow({ className = "" }: { className?: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className={`h-4 w-4 shrink-0 ${className}`} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M5 12h14M13 6l6 6-6 6" />
    </svg>
  );
}

/**
 * The desktop Events entry: a disclosure button that opens a mega menu below the bar, listing the
 * programmes on the left and the next dated event on the right.
 *
 * A mouse opens it by hovering (and a click then keeps it open); a click, tap or Enter opens it
 * anywhere. Esc, a press outside, focus moving out, or following one of its links closes it.
 *
 * The panel is positioned against the bar (Navbar makes it `relative`), so it spans the bar's width.
 * It's solid rather than blurred glass: a backdrop-filter inside the bar's own backdrop-filter
 * can only blur the bar, not the page.
 */
export function EventsMenu({ menu }: { menu: EventsMenuData }) {
  const [open, setOpen] = useState(false);
  const openedBy = useRef<"hover" | "click">("click");
  const timer = useRef<number | undefined>(undefined);
  const rootRef = useRef<HTMLLIElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  const cancel = () => window.clearTimeout(timer.current);
  const later = (run: () => void, ms: number) => {
    cancel();
    timer.current = window.setTimeout(run, ms);
  };

  const close = useCallback((refocus: boolean) => {
    window.clearTimeout(timer.current);
    setOpen(false);
    if (refocus) buttonRef.current?.focus();
  }, []);

  useEffect(() => () => window.clearTimeout(timer.current), []);

  useEffect(() => {
    if (!open) return;
    const root = rootRef.current;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (event.target instanceof Node && !root?.contains(event.target)) close(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      close(!!root?.contains(document.activeElement));
    };
    document.addEventListener("pointerdown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open, close]);

  const onPointerEnter = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancel();
    if (!open) {
      later(() => {
        openedBy.current = "hover";
        setOpen(true);
      }, OPEN_DELAY);
    }
  };

  const onPointerLeave = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    cancel();
    if (open && openedBy.current === "hover") later(() => setOpen(false), CLOSE_DELAY);
  };

  const onButtonClick = () => {
    cancel();
    if (!open) {
      openedBy.current = "click";
      setOpen(true);
    } else if (openedBy.current === "hover") {
      // Hover already opened it: the click means "keep it open", not "close it".
      openedBy.current = "click";
    } else {
      close(false);
    }
  };

  /** Focus that moves to another control outside closes it. A press on nothing (relatedTarget null) is handled by pointerdown. */
  const onBlur = (event: FocusEvent) => {
    const next = event.relatedTarget;
    if (open && next instanceof Node && !event.currentTarget.contains(next)) close(false);
  };

  const onPanelClick = (event: MouseEvent) => {
    if (event.target instanceof Element && event.target.closest("a")) close(false);
  };

  const { next } = menu;

  return (
    <li ref={rootRef} onPointerEnter={onPointerEnter} onPointerLeave={onPointerLeave} onBlur={onBlur}>
      <button
        ref={buttonRef}
        type="button"
        aria-expanded={open}
        aria-controls={panelId}
        onClick={onButtonClick}
        className={`${NAV_PILL} inline-flex items-center gap-1.5 px-4 py-2 text-[15px] aria-expanded:text-paper`}
      >
        <span aria-hidden="true" className={NAV_LIQUID} />
        {menu.label}
        <Chevron className="transition-transform duration-300 group-aria-expanded:rotate-180" />
        <Suspense fallback={null}>
          <NavActiveMarker href={menu.href} />
        </Suspense>
      </button>

      <div id={panelId} onClick={onPanelClick} className={`${PANEL} ${open ? PANEL_OPEN : PANEL_CLOSED}`}>
        <div
          className={`grid gap-8 rounded-3xl border border-paper/20 bg-ink p-6 text-paper shadow-[inset_0_0_10px_rgba(255,255,255,0.12),0_30px_60px_-20px_rgba(0,0,0,0.7)] xl:p-8 ${
            next ? "grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]" : ""
          }`}
        >
          <div className="flex flex-col">
            <SectionLabel>{menu.gatherings}</SectionLabel>
            <ul className="mb-5 mt-4 grid grid-cols-2 gap-2">
              {menu.programmes.map((programme) => (
                <li key={programme.href}>
                  <Link
                    href={programme.href}
                    className="group/row relative isolate flex h-full flex-col overflow-clip rounded-2xl border border-paper/10 p-4 transition-colors duration-300 hover:border-transparent focus-visible:border-transparent"
                  >
                    <span aria-hidden="true" className={NAV_LIQUID} />
                    <span className="flex items-start justify-between gap-3">
                      <span className="font-display text-xl uppercase leading-tight text-balance">
                        {programme.title}
                        {programme.short && (
                          <span className="ml-2 inline-block translate-y-[-0.2em] rounded-full border border-paper/40 px-2 py-0.5 align-middle font-sans text-[0.6rem] font-semibold tracking-[0.2em]">
                            {programme.short}
                          </span>
                        )}
                      </span>
                      <Arrow className="mt-1 text-paper/50 transition-[translate,color] duration-300 group-hover/row:translate-x-1 group-hover/row:text-paper group-focus-visible/row:text-paper" />
                    </span>
                    <span className="mt-2 font-sans text-sm leading-snug text-paper/65 transition-colors duration-300 group-hover/row:text-paper group-focus-visible/row:text-paper">
                      {programme.blurb}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            <Link
              href={menu.all.href}
              className="group/all mt-auto inline-flex items-center gap-2 self-start rounded-full font-sans text-sm font-semibold text-paper/85 transition-colors hover:text-paper"
            >
              {menu.all.label}
              <Arrow className="transition-transform duration-300 group-hover/all:translate-x-1" />
            </Link>
          </div>

          {next && (
            <div className="border-l border-paper/10 pl-8">
              <SectionLabel>{menu.nextLabel}</SectionLabel>
              <Link href={next.href} className="group/next mt-4 block rounded-2xl">
                <span className="relative block aspect-[16/10] overflow-hidden rounded-2xl">
                  <Photo
                    asset={next.image}
                    sizes="(min-width: 1280px) 420px, 30vw"
                    className="transition-transform duration-700 ease-out group-hover/next:scale-105"
                  />
                </span>
                <span className="mt-4 block font-display text-2xl uppercase leading-tight text-balance">{next.title}</span>
                <span className="mt-1 block font-sans text-sm text-paper/70">
                  <time dateTime={next.startsAt}>{next.date}</time> · {next.location}
                </span>
              </Link>
            </div>
          )}
        </div>
      </div>
    </li>
  );
}
