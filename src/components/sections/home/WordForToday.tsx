import type { WordForToday as WordForTodayContent } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { ScrubZoom } from "@/components/motion/ScrubZoom";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { BwImage } from "@/components/ui/BwImage";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";

const DATE_FORMAT = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });

/** Full-bleed photo with centred text (Tony Robbins "Master every area" reference). */
export function WordForToday({ word }: { word: WordForTodayContent }) {
  return (
    <section className="relative flex min-h-[90svh] items-center overflow-hidden bg-ink py-28 text-paper">
      <ScrubZoom className="absolute inset-0">
        <BwImage asset={word.image} sizes="100vw" />
      </ScrubZoom>
      <div className="absolute inset-0 bg-ink/70" />

      <Container className="relative text-center">
        <SectionLabel>Word for today</SectionLabel>
        <SplitReveal by="lines" trigger="scroll" className="mt-6">
          <h2 className="mx-auto max-w-4xl font-display text-display-md uppercase text-balance">{word.title}</h2>
        </SplitReveal>
        <Reveal className="mx-auto mt-8 max-w-2xl">
          <p className="font-sans text-xs font-semibold uppercase tracking-[0.3em] text-paper/60">
            <time dateTime={word.date}>{DATE_FORMAT.format(new Date(`${word.date}T00:00:00Z`))}</time>
          </p>
          <p className="mt-6 font-accent text-2xl italic leading-snug text-paper/90 md:text-3xl">{word.excerpt}</p>
          <Button href={word.href} variant="outline-light" className="mt-10">
            Read more
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
