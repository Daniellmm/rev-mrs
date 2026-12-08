import type { EventItem, HomeContent, SiteSettings } from "@/content/types";
import { MaskReveal } from "@/components/motion/MaskReveal";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { NextEventCard } from "./NextEventCard";

export function Hero({
  hero,
  wordmark,
  nextEvent,
  timeZone,
}: {
  hero: HomeContent["hero"];
  wordmark: SiteSettings["wordmark"];
  nextEvent: EventItem | null;
  timeZone: string;
}) {
  return (
    <section className="relative overflow-hidden bg-ink text-paper">
      <Container className="relative flex min-h-svh flex-col pb-10 pt-24 md:pb-14 lg:pt-28">
        {/* Portrait: in flow on mobile, floated right on desktop. */}
        <div className="relative ml-auto aspect-[4/5] w-[72%] max-w-[480px] lg:absolute lg:right-[9%] lg:top-[13%] lg:ml-0 lg:w-[30%]">
          <Parallax speed={-0.5} className="absolute inset-0">
            <MaskReveal trigger="load" className="relative h-full w-full overflow-hidden">
              <Photo asset={hero.portrait} sizes="(min-width: 1024px) 40vw, 90vw" priority />
            </MaskReveal>
          </Parallax>
        </div>

        {/* Giant name, layered over the portrait. A soft shadow keeps it readable over the colour photo. */}
        <div className="relative z-20 -mt-[14vw] [text-shadow:0_2px_30px_rgb(0_0_0/0.35)] lg:absolute lg:inset-x-0 lg:top-[31%] lg:mt-0">
          <SplitReveal by="chars" trigger="load">
            <h1 className="whitespace-nowrap font-display text-display-xl uppercase lg:text-center">
              {wordmark.caps}{" "}
              <em className="font-accent text-[1.05em] font-normal normal-case italic">{wordmark.accent}</em>
            </h1>
          </SplitReveal>
        </div>

        <div className="relative z-20 mt-10 grid gap-10 lg:mt-auto lg:grid-cols-[1fr_auto] lg:items-end">
          <Reveal trigger="load" delay={0.8}>
            <SectionLabel>{hero.label}</SectionLabel>
            <p className="mt-4 max-w-md font-sans text-lg text-paper/80 md:text-xl">{hero.tagline}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button href={hero.primaryCta.href} variant="solid-light">
                {hero.primaryCta.label}
              </Button>
              <Button href={hero.secondaryCta.href} variant="outline-light">
                {hero.secondaryCta.label}
              </Button>
            </div>
          </Reveal>
          {nextEvent && (
            <Reveal trigger="load" delay={1}>
              <NextEventCard event={nextEvent} timeZone={timeZone} />
            </Reveal>
          )}
        </div>
      </Container>
    </section>
  );
}
