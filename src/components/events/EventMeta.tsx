import type { EventItem } from "@/content/types";
import { formatEventRange } from "@/lib/events";

/** When and where: "Sat 19 – Mon 21 Jun 2027 · Abuja, Nigeria · Gracehill Retreat Centre". */
export function EventMeta({ event, timeZone, className = "" }: { event: EventItem; timeZone: string; className?: string }) {
  return (
    <p className={`font-sans text-sm ${className}`}>
      <time dateTime={event.startsAt}>{formatEventRange(event.startsAt, event.endsAt, timeZone)}</time>
      <span aria-hidden="true"> · </span>
      <span>{event.location}</span>
      {event.venue && (
        <>
          <span aria-hidden="true"> · </span>
          <span>{event.venue}</span>
        </>
      )}
    </p>
  );
}
