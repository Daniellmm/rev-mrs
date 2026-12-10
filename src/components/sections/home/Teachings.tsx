import type { HomeContent, Teaching } from "@/content/types";
import { teachingHref } from "@/content/teachings";
import { HorizontalScroll } from "@/components/motion/HorizontalScroll";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { PosterCard } from "@/components/ui/PosterCard";
import { SectionLabel } from "@/components/ui/SectionLabel";

const TAGS = { "video-series": "Video series", book: "Book" } as const;

export function Teachings({ teachings, items }: { teachings: HomeContent["teachings"]; items: Teaching[] }) {
  return (
    <div className="bg-ink text-paper">
      <HorizontalScroll
        label="Teachings and resources"
        className="flex flex-col justify-center py-24 lg:min-h-svh lg:py-20"
        header={
          <Container className="mb-12 grid gap-6 lg:mb-14 lg:grid-cols-[1fr_auto] lg:items-end">
            <div>
              <SectionLabel>{teachings.label}</SectionLabel>
              <SplitReveal by="lines" trigger="scroll" className="mt-5">
                <AccentHeading parts={teachings.heading} className="text-display-md" />
              </SplitReveal>
            </div>
            <Reveal>
              <p className="max-w-sm font-sans text-base text-paper/70 lg:text-right">{teachings.intro}</p>
            </Reveal>
          </Container>
        }
      >
        {items.map((item) => (
          <PosterCard
            key={item.id}
            href={teachingHref(item)}
            tag={TAGS[item.kind]}
            title={item.title}
            blurb={item.blurb}
            image={item.image}
            cutout={item.kind === "book"}
            className="w-[78vw] snap-start sm:w-[46vw] lg:w-[28vw]"
          />
        ))}
      </HorizontalScroll>

      <Container className="flex flex-wrap gap-3 pb-24">
        {teachings.ctas.map((cta) => (
          <Button key={cta.href} href={cta.href} variant="outline-light">
            {cta.label}
          </Button>
        ))}
      </Container>
    </div>
  );
}
