import type { AboutContent } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

export function Journey({ journey }: { journey: AboutContent["journey"] }) {
  const years = journey.milestones.map((milestone) => milestone.year);
  const range = years.length > 0 ? `${Math.min(...years)} — ${Math.max(...years)}` : "";

  return (
    <section className="paper py-24 md:py-36">
      <Container className="grid gap-12 lg:grid-cols-[1fr_auto] lg:gap-16">
        <div>
          <SectionLabel>{journey.label}</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-6">
            <AccentHeading parts={journey.heading} className="text-display-md" />
          </SplitReveal>

          <ol className="mt-16 border-l border-ink/20 md:mt-20">
            {journey.milestones.map((milestone) => (
              <li key={milestone.year} className="relative pb-12 pl-8 last:pb-0 md:pb-16 md:pl-14">
                <span aria-hidden="true" className="absolute -left-[5px] top-[0.9em] h-2.5 w-2.5 rounded-full bg-ink" />
                <Reveal className="grid gap-3 md:grid-cols-[minmax(10rem,16rem)_1fr] md:items-baseline md:gap-10">
                  <p className="font-display text-display-md leading-none">
                    <time dateTime={String(milestone.year)}>{milestone.year}</time>
                  </p>
                  <div>
                    <h3 className="font-sans text-xl font-semibold">{milestone.title}</h3>
                    <p className="mt-2 max-w-lg font-sans text-base leading-relaxed text-ink/70">{milestone.description}</p>
                  </div>
                </Reveal>
              </li>
            ))}
          </ol>
        </div>

        {range && (
          <SectionLabel vertical className="hidden self-start lg:sticky lg:top-32 lg:block">
            {range}
          </SectionLabel>
        )}
      </Container>
    </section>
  );
}
