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

/** Shared by the solid name and its outlined copy, so the two line up glyph for glyph. */
const NAME = "font-display uppercase leading-[0.84] text-[clamp(3.25rem,15.5vw,15rem)] lg:text-[min(15.5vw,25svh)]";

function NameLines({ fullName }: { fullName: SiteSettings["fullName"] }) {
  return (
    <>
      <span className="block pb-[0.08em] font-accent text-[0.3em] font-normal normal-case italic leading-none">
        {fullName.title}
      </span>{" "}
      <span className="block whitespace-nowrap">{fullName.first}</span>{" "}
      <span className="block whitespace-nowrap lg:text-right">{fullName.last}</span>
    </>
  );
}

/**
 * The name in three layers: solid letters at the back, the cut-out portrait in front of them,
 * and an outlined copy of the name on top. Where a letter crosses her, only its outline shows.
 * The section is the stacking context; nothing between it and the layers sets a z-index.
 */
export function Hero({
  hero,
  fullName,
  nextEvent,
  timeZone,
}: {
  hero: HomeContent["hero"];
  fullName: SiteSettings["fullName"];
  nextEvent: EventItem | null;
  timeZone: string;
}) {
  return (
    <section className="relative isolate overflow-hidden bg-ink text-paper">
      <Container className="relative flex min-h-svh flex-col pb-10 pt-28 md:pb-14 lg:pt-28">
        <div className="relative">
          <SplitReveal by="chars" trigger="load" className="relative z-0">
            <h1 className={NAME}>
              <NameLines fullName={fullName} />
            </h1>
          </SplitReveal>
          <SplitReveal by="chars" trigger="load" className="pointer-events-none absolute inset-0 z-20">
            <p aria-hidden="true" data-name-outline="" className={`${NAME} text-transparent [-webkit-text-stroke:1.5px_var(--color-paper)]`}>
              <NameLines fullName={fullName} />
            </p>
          </SplitReveal>
        </div>

        {/* Cut-out portrait: in flow under the name on mobile, rising from the bottom edge on desktop; its lower part fades into the black so the copy over it stays readable. */}
        <div className="relative z-10 mx-auto -mt-[26vw] aspect-[1024/1058] w-[min(94%,32rem)] [mask-image:linear-gradient(to_bottom,black_72%,transparent)] lg:absolute lg:bottom-0 lg:left-4/5 lg:mt-0 lg:h-[min(98svh,74rem)] lg:w-auto lg:-translate-x-[36%]">
          <Parallax speed={0.6} className="absolute inset-0">
            <MaskReveal trigger="load" className="relative h-full w-full">
              <Photo asset={hero.portrait} fit="contain" sizes="(min-width: 1024px) 60vw, 94vw" priority />
            </MaskReveal>
          </Parallax>
        </div>

        <div className="relative z-30 -mt-6 grid gap-10 lg:mt-auto lg:grid-cols-[1fr_auto] lg:items-end">
          <Reveal trigger="load" delay={0.8}>
            <SectionLabel>{hero.label}</SectionLabel>
            <p className="mt-4 max-w-md font-sans text-lg text-paper/80 md:text-xl lg:max-w-sm">{hero.tagline}</p>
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
