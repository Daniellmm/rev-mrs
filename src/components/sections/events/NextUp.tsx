import Link from "next/link";
import { RegisterButton } from "@/components/events/RegisterButton";
import { EventMeta } from "@/components/events/EventMeta";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Container } from "@/components/ui/Container";
import { Photo } from "@/components/ui/Photo";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { EventItem, EventsLabels } from "@/content/types";
import { programmeHref } from "@/lib/events";

/** The soonest gathering, large: photo beside its title, when and where, and how to register. */
export function NextUp({ event, labels, timeZone }: { event: EventItem; labels: EventsLabels; timeZone: string }) {
  return (
    <section className="bg-ink py-24 text-paper md:py-32">
      <Container className="grid items-center gap-10 md:grid-cols-[1.1fr_1fr] md:gap-16">
        <Reveal className="relative aspect-[4/3] overflow-hidden rounded-sm">
          <Photo asset={event.image} sizes="(min-width: 768px) 55vw, 100vw" />
        </Reveal>
        <div>
          <SectionLabel>{labels.nextUp}</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-5">
            <h2 className="font-display text-display-md uppercase text-balance break-words">{event.title}</h2>
          </SplitReveal>
          <Reveal delay={0.2}>
            <EventMeta event={event} timeZone={timeZone} className="mt-5 text-paper/75" />
            {event.description && <p className="mt-5 max-w-md font-sans text-lg text-paper/75">{event.description}</p>}
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <RegisterButton registration={event.registration} labels={labels} eventTitle={event.title} tone="light" />
              {event.programme && (
                <Link
                  href={programmeHref(event.programme)}
                  className="font-sans text-sm font-semibold underline decoration-paper/40 underline-offset-4 transition-colors hover:decoration-paper"
                >
                  {labels.viewProgramme}
                </Link>
              )}
            </div>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
