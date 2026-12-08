import type { HomeContent } from "@/content/types";
import { CountUp } from "@/components/motion/CountUp";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { BwImage } from "@/components/ui/BwImage";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { Signature } from "@/components/ui/Signature";

/** Kevin Spacey "About" block: side label, signature, offset-framed portrait. */
export function MeetPastor({ meet }: { meet: HomeContent["meet"] }) {
  return (
    <section className="paper py-24 md:py-36">
      <Container className="grid gap-16 lg:grid-cols-[auto_1.1fr_0.9fr] lg:gap-14">
        <SectionLabel vertical className="hidden self-start lg:block">
          {meet.sideLabel}
        </SectionLabel>

        <div>
          <SectionLabel>{meet.label}</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-6">
            <AccentHeading parts={meet.heading} className="text-display-md" />
          </SplitReveal>
          <Reveal className="mt-8 max-w-xl space-y-5 font-sans text-lg leading-relaxed text-ink/75">
            {meet.paragraphs.map((paragraph) => (
              <p key={paragraph}>{paragraph}</p>
            ))}
          </Reveal>

          <dl className="mt-12 grid grid-cols-2 gap-y-8 sm:grid-cols-4">
            {meet.stats.map((stat) => (
              <div key={stat.label} className="flex flex-col-reverse border-l border-ink/15 pl-4">
                <dt className="mt-2 font-sans text-[0.65rem] font-semibold uppercase tracking-[0.25em] text-ink/60">
                  {stat.label}
                </dt>
                <dd className="font-display text-4xl leading-none md:text-5xl">
                  <CountUp value={stat.value} suffix={stat.suffix} />
                </dd>
              </div>
            ))}
          </dl>

          <div className="mt-12 flex flex-wrap items-center gap-8">
            <Signature />
            <Button href={meet.cta.href} variant="solid-dark">
              {meet.cta.label}
            </Button>
          </div>
        </div>

        <div className="relative w-[calc(100%-1.5rem)] max-w-md self-center lg:w-full">
          <div aria-hidden="true" className="absolute inset-0 translate-x-6 translate-y-6 border border-ink/40" />
          <div className="relative aspect-[4/5] overflow-hidden bg-neutral-200">
            <Parallax speed={0.3} className="absolute -inset-y-[8%] inset-x-0">
              <BwImage asset={meet.portrait} sizes="(min-width: 1024px) 30vw, 90vw" />
            </Parallax>
          </div>
        </div>
      </Container>
    </section>
  );
}
