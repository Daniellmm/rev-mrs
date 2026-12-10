import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import type { RichHeading } from "@/content/types";
import { channelLinks, mediaContent } from "@/content/ui";

/** Closing call to subscribe to the channel. */
export function SubscribeBand({ heading, text }: { heading: RichHeading; text: string }) {
  const { cta } = mediaContent.subscribe;
  return (
    <section className="relative overflow-hidden py-28 text-center md:py-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] bg-[radial-gradient(ellipse_at_50%_100%,rgba(228,22,32,0.22),transparent_65%)]"
      />
      <Container className="relative">
        <SplitReveal by="lines" trigger="scroll">
          <AccentHeading parts={heading} className="text-display-md [&_em]:text-accent" />
        </SplitReveal>
        <Reveal>
          <p className="mx-auto mt-6 max-w-xl font-sans text-lg text-paper/70">{text}</p>
          <Button href={channelLinks.subscribe} variant="solid-light" newTab className="mt-10">
            {cta} <span aria-hidden="true">↗</span>
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
