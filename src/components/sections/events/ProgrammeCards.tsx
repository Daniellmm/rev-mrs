import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import { Photo } from "@/components/ui/Photo";
import type { EventProgramme } from "@/content/types";
import { programmeHref } from "@/lib/events";

/** A card for each programme, in menu order, linking to its page. Nothing is drawn when there are none. */
export function ProgrammeCards({ programmes, heading }: { programmes: EventProgramme[]; heading: string }) {
  if (programmes.length === 0) return null;
  return (
    <section className="bg-ink py-24 text-paper md:py-32">
      <Container>
        <SplitReveal by="lines" trigger="scroll">
          <h2 className="font-display text-display-md uppercase text-balance">{heading}</h2>
        </SplitReveal>
        <ul className="mt-12 grid gap-x-6 gap-y-12 md:mt-16 md:grid-cols-2 xl:grid-cols-4">
          {programmes.map((programme, index) => (
            <Reveal as="li" key={programme.slug} delay={index * 0.08}>
              <Link href={programmeHref(programme.slug)} className="group block">
                <div className="relative aspect-[4/5] overflow-hidden rounded-sm">
                  <Photo
                    asset={programme.image}
                    sizes="(min-width: 1280px) 25vw, (min-width: 768px) 50vw, 100vw"
                    className="transition-transform duration-700 group-hover:scale-105"
                  />
                </div>
                {/* Always takes its line, so every card's heading starts at the same height. */}
                <p className="mt-5 min-h-[1.1em] font-sans text-[0.7rem] font-medium uppercase tracking-[0.32em] text-paper/60">
                  {programme.short}
                </p>
                <AccentHeading as="h3" parts={programme.heading} className="mt-2 text-3xl leading-none" />
                <p className="mt-3 font-sans text-base text-paper/70">{programme.blurb}</p>
              </Link>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
