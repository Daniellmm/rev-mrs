import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PinIcon } from "@/components/ui/icons";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ContactContent, Office } from "@/content/types";
import { directionsHref, mapEmbedHref } from "@/lib/links";

/**
 * The office's address with a link to directions, beside a Google map of it.
 * No bottom padding: the Follow section below is on the same ink and gives the space.
 */
export function ContactVisit({ visit, office }: { visit: ContactContent["visit"]; office: Office }) {
  return (
    <section className="bg-ink pt-24 text-paper md:pt-36">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-end lg:gap-20">
        <div>
          <SectionLabel>{visit.label}</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-6">
            <AccentHeading parts={visit.heading} className="text-display-md" />
          </SplitReveal>
          <Reveal>
            <p className="mt-6 max-w-md font-sans text-lg text-paper/70">{visit.intro}</p>
            <address className="mt-10 border-t border-paper/15 pt-6 not-italic">
              <span className="block font-sans text-xl font-medium md:text-2xl">{office.name}</span>
              <span className="mt-3 block font-sans text-base leading-relaxed text-paper/70">
                {office.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </span>
            </address>
            <Button
              href={directionsHref(office.mapQuery, office.placeId)}
              variant="solid-light"
              newTab
              className="mt-8"
            >
              <PinIcon />
              {visit.directions}
            </Button>
          </Reveal>
        </div>

        <Reveal>
          <div className="relative aspect-4/5 overflow-hidden rounded-2xl border border-paper/15 bg-paper/3 sm:aspect-16/10">
            <iframe
              src={mapEmbedHref(office.mapQuery)}
              title={`${visit.map}: ${office.name}, ${office.address.join(", ")}`}
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
              className="absolute inset-0 h-full w-full border-0"
            />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
