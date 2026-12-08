import type { AboutContent } from "@/content/types";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { BwImage } from "@/components/ui/BwImage";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Signature } from "@/components/ui/Signature";

/** Mirror of the home "Meet" block: portrait on the left, side label on the right. */
export function Story({ story }: { story: AboutContent["story"] }) {
  return (
    <section className="paper py-24 md:py-36">
      <Container className="grid gap-16 lg:grid-cols-[0.9fr_1.1fr_auto] lg:gap-16">
        <div className="relative order-2 ml-6 w-[calc(100%-1.5rem)] max-w-md self-center lg:order-none">
          <div aria-hidden="true" className="absolute inset-0 -translate-x-6 translate-y-6 border border-ink/40" />
          <div className="relative aspect-[4/5] overflow-hidden bg-neutral-200">
            <Parallax speed={0.3} className="absolute -inset-y-[8%] inset-x-0">
              <BwImage asset={story.portrait} sizes="(min-width: 1024px) 30vw, 90vw" />
            </Parallax>
          </div>
        </div>

        <div className="order-1 lg:order-none">
          <SectionLabel className="lg:hidden">{story.sideLabel}</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-6 lg:mt-0">
            <AccentHeading parts={story.heading} className="text-display-md" />
          </SplitReveal>
          <Reveal className="mt-8 max-w-xl space-y-5 font-sans text-lg leading-relaxed text-ink/75">
            {story.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Reveal>
          <Reveal className="mt-10">
            <Signature />
          </Reveal>
        </div>

        <SectionLabel vertical className="hidden self-start lg:block">
          {story.sideLabel}
        </SectionLabel>
      </Container>
    </section>
  );
}
