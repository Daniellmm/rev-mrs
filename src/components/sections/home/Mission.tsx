import type { HomeContent } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { NewsletterForm } from "./NewsletterForm";

/** Stacked mission words (Tony Robbins "Pillars"), the big quote, then the newsletter card. */
export function Mission({
  mission,
  newsletter,
}: {
  mission: HomeContent["mission"];
  newsletter: HomeContent["newsletter"];
}) {
  return (
    <section className="paper py-24 md:py-36">
      <Container>
        <div className="grid gap-16 lg:grid-cols-2 lg:items-end">
          <div>
            <SectionLabel>Our mission</SectionLabel>
            <ul className="mt-6">
              {mission.words.map((word) => (
                <li key={word}>
                  <SplitReveal by="lines" trigger="scroll">
                    <p className="font-display text-display-lg uppercase">{word}</p>
                  </SplitReveal>
                </li>
              ))}
            </ul>
          </div>
          <SplitReveal by="lines" trigger="scroll">
            <AccentHeading as="p" parts={mission.quote} className="text-display-md" />
          </SplitReveal>
        </div>

        <Reveal className="mt-20 rounded-sm bg-ink p-8 text-paper md:mt-28 md:p-14">
          <div className="grid gap-6 lg:grid-cols-[1fr_1.2fr] lg:items-center lg:gap-16">
            <div>
              <h2 className="font-display text-4xl uppercase md:text-5xl">{newsletter.heading}</h2>
              <p className="mt-4 max-w-md font-sans text-base text-paper/70">{newsletter.text}</p>
            </div>
            <NewsletterForm />
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
