import type { AboutContent } from "@/content/types";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";

/** One saying across the full width. `caption` labels where it comes from ("From the book"). */
export function BigQuote({ quote, caption }: { quote: AboutContent["quote"]; caption?: string }) {
  return (
    <section className="bg-ink py-28 text-paper md:py-44">
      <Container>
        <figure className="mx-auto max-w-6xl text-center">
          {caption && (
            <figcaption className="mb-10 font-sans text-[0.7rem] font-medium uppercase tracking-[0.32em] opacity-70">{caption}</figcaption>
          )}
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
