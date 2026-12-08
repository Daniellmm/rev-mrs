import type { AboutContent } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";

export function ClosingCta({ closing }: { closing: AboutContent["closing"] }) {
  return (
    <section className="paper border-t border-ink/10 py-28 md:py-40">
      <Container className="text-center">
        <SplitReveal by="lines" trigger="scroll">
          <AccentHeading parts={closing.heading} className="mx-auto max-w-6xl text-display-lg" />
        </SplitReveal>
        <Reveal className="mt-12">
          <Button href={closing.cta.href} variant="solid-dark">
            {closing.cta.label} <span aria-hidden="true">→</span>
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
