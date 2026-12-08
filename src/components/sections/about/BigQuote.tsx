import type { AboutContent } from "@/content/types";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";

export function BigQuote({ quote }: { quote: AboutContent["quote"] }) {
  return (
    <section className="bg-ink py-28 text-paper md:py-44">
      <Container>
        <figure className="mx-auto max-w-6xl text-center">
          <span aria-hidden="true" className="block h-[0.5em] font-accent text-[clamp(6rem,14vw,12rem)] leading-none text-paper/30">
            &ldquo;
          </span>
          <blockquote>
            <SplitReveal by="lines" trigger="scroll">
              <AccentHeading as="p" parts={quote} className="text-display-lg" />
            </SplitReveal>
          </blockquote>
        </figure>
      </Container>
    </section>
  );
}
