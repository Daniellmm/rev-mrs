import { pillClasses } from "@/components/ui/Button";
import type { EventItem, EventsLabels } from "@/content/types";

/** Where an event's link opens: its own site, in a new tab. */
export const NEW_TAB = { target: "_blank", rel: "noopener noreferrer" } as const;

/**
 * The event's button: "Register" or "Visit website", opening the event's own page in a new tab.
 * Nothing is drawn until the event has a link. `tone` matches the section behind it.
 */
export function EventLink({
  link,
  labels,
  eventTitle,
  tone = "dark",
}: {
  link?: EventItem["link"];
  labels: Pick<EventsLabels, "register" | "visitWebsite">;
  eventTitle: string;
  /** "light" on a dark section, "dark" on a paper one. */
  tone?: "light" | "dark";
}) {
  if (!link) return null;
  return (
    <a href={link.href} {...NEW_TAB} className={pillClasses(tone === "light" ? "solid-light" : "solid-dark")}>
      {link.kind === "website" ? labels.visitWebsite : labels.register}
      <span className="sr-only">
        : {eventTitle} (opens in a new tab)
      </span>
    </a>
  );
}

/** The event's title, linked to its own page when it has one. */
export function EventTitle({ event, className = "" }: { event: EventItem; className?: string }) {
  if (!event.link) return <>{event.title}</>;
  return (
    <a href={event.link.href} {...NEW_TAB} className={`transition-opacity hover:opacity-70 ${className}`}>
      {event.title}
      <span className="sr-only"> (opens in a new tab)</span>
    </a>
  );
}
