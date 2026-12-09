import Link from "next/link";
import type { EventItem } from "@/content/types";
import { eventHref, formatEventDate } from "@/lib/events";
import { Photo } from "@/components/ui/Photo";

/** Small "Next event" card in the hero (Tony Robbins reference). */
export function NextEventCard({ event, timeZone }: { event: EventItem; timeZone: string }) {
  return (
    <Link
      href={eventHref(event)}
      className="group flex w-full max-w-sm items-center gap-4 rounded-sm border border-paper/20 bg-ink/70 p-3 pr-5 backdrop-blur-md transition-colors hover:border-paper/50"
    >
      <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded-sm">
        <Photo asset={event.image} sizes="80px" className="transition-transform duration-500 group-hover:scale-110" />
      </div>
      <div className="min-w-0">
        <p className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-paper/60">Next event</p>
        <p className="mt-1 font-display text-xl uppercase leading-tight text-balance break-words">{event.title}</p>
        <p className="mt-1 font-sans text-sm text-paper/70">
          <time dateTime={event.startsAt}>{formatEventDate(event.startsAt, timeZone)}</time> · {event.location}
        </p>
      </div>
    </Link>
  );
}
