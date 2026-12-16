import { EventMeta } from "@/components/events/EventMeta";
import { RegisterButton } from "@/components/events/RegisterButton";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import type { EventItem, EventsLabels } from "@/content/types";

/**
 * The programme's dates still to come, each with how to register. With none set, the "coming soon"
 * text, so the page always says when to check back.
 */
export function ProgrammeDates({
  events,
  labels,
  comingSoon,
  timeZone,
}: {
  events: EventItem[];
  labels: EventsLabels;
  comingSoon: string;
  timeZone: string;
}) {
  return (
    <section data-section="programme-dates" className="bg-ink py-24 text-paper md:py-32">
      <Container>
        <h2 className="font-display text-display-md uppercase text-balance">{labels.programmeDates}</h2>
        {events.length === 0 ? (
          <Reveal>
            <p className="mt-8 max-w-xl font-sans text-lg text-paper/75">{comingSoon}</p>
          </Reveal>
        ) : (
          <ul className="mt-10 divide-y divide-paper/15 border-y border-paper/15 md:mt-14">
            {events.map((event) => (
              <Reveal as="li" key={event.id} className="grid gap-4 py-7 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
                <div className="min-w-0">
                  <EventMeta event={event} timeZone={timeZone} className="text-paper/70" />
                  <p className="mt-2 font-display text-2xl uppercase leading-tight text-balance break-words md:text-3xl">{event.title}</p>
                  {event.description && <p className="mt-2 max-w-2xl font-sans text-base text-paper/70">{event.description}</p>}
                </div>
                <div className="justify-self-start md:justify-self-end">
                  <RegisterButton registration={event.registration} labels={labels} eventTitle={event.title} tone="light" />
                </div>
              </Reveal>
            ))}
          </ul>
        )}
      </Container>
    </section>
  );
}
