import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { ShopContent } from "@/content/types";
import { emailHref } from "@/lib/links";

/** Closing band: bulk orders by email. */
export function OrderBand({ closing, email }: { closing: ShopContent["closing"]; email: string }) {
  return (
    <section className="relative overflow-hidden border-t border-paper/10 bg-ink py-28 text-center text-paper md:py-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(228,22,32,0.22),transparent_65%)]"
      />
      <Container className="relative">
        <SplitReveal by="lines" trigger="scroll">
          <AccentHeading parts={closing.heading} className="text-display-md [&_em]:text-accent" />
        </SplitReveal>
        <Reveal>
          <p className="mx-auto mt-6 max-w-xl font-sans text-lg text-paper/70">{closing.text}</p>
          <Button href={emailHref(email, closing.subject)} variant="solid-light" className="mt-10">
            {closing.cta}
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
