import Link from "next/link";
import { EventMeta } from "@/components/events/EventMeta";
import { RegisterButton } from "@/components/events/RegisterButton";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Container } from "@/components/ui/Container";
import type { EventItem, EventsLabels } from "@/content/types";
import { groupByMonth, programmeHref } from "@/lib/events";

/** The later dates, a month at a time. Nothing is drawn when there are none. */
export function UpcomingList({ events, labels, timeZone }: { events: EventItem[]; labels: EventsLabels; timeZone: string }) {
  if (events.length === 0) return null;
  return (
    <section className="paper py-24 md:py-32">
      <Container>
        <SplitReveal by="lines" trigger="scroll">
          <h2 className="font-display text-display-md uppercase text-balance">{labels.upcoming}</h2>
        </SplitReveal>
        <div className="mt-12 space-y-14 md:mt-16">
          {groupByMonth(events, timeZone).map((month) => (
            <div key={month.key}>
              <h3 className="font-sans text-[0.7rem] font-medium uppercase tracking-[0.32em] opacity-70">{month.label}</h3>
              <ul className="mt-4 divide-y divide-ink/15 border-y border-ink/15">
                {month.events.map((event) => (
                  <Reveal as="li" key={event.id} className="grid gap-4 py-6 md:grid-cols-[1fr_auto] md:items-center md:gap-10">
                    <div className="min-w-0">
                      <EventMeta event={event} timeZone={timeZone} className="text-ink/65" />
                      <p className="mt-2 font-display text-2xl uppercase leading-tight text-balance break-words md:text-3xl">
                        {event.programme ? (
                          <Link href={programmeHref(event.programme)} className="transition-opacity hover:opacity-70">
                            {event.title}
                          </Link>
                        ) : (
                          event.title
                        )}
                      </p>
                      {event.description && <p className="mt-2 max-w-2xl font-sans text-base text-ink/70">{event.description}</p>}
                    </div>
                    <div className="justify-self-start md:justify-self-end">
                      <RegisterButton registration={event.registration} labels={labels} eventTitle={event.title} />
                    </div>
                  </Reveal>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </Container>
    </section>
  );
}
