import type { PageIntro } from "@/content/types";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { BwImage } from "@/components/ui/BwImage";
import { Container } from "@/components/ui/Container";

/** Angled slices, after the Mother's Day poster reference. */
const STRIP_SHAPES = [
  "polygon(0 0, 100% 0, 78% 100%, 0 100%)",
  "polygon(22% 0, 100% 0, 78% 100%, 0 100%)",
  "polygon(22% 0, 100% 0, 100% 100%, 0 100%)",
];

function Title({ intro }: { intro: PageIntro }) {
  return (
    <>
      <SplitReveal by="chars" trigger="load">
        <AccentHeading as="h1" parts={intro.title} className="text-display-lg" />
      </SplitReveal>
      <Reveal trigger="load" delay={0.6}>
        <p className="mt-6 max-w-xl font-sans text-lg text-paper/75 md:text-xl">{intro.intro}</p>
      </Reveal>
    </>
  );
}

export function PageHero({ intro, variant }: { intro: PageIntro; variant: "strips" | "single" }) {
  if (variant === "single") {
    const image = intro.images[0];
    return (
      <section className="relative flex min-h-[85svh] items-end overflow-hidden bg-ink pb-16 pt-32 text-paper md:pb-24">
        <div className="absolute inset-0">
          <Parallax speed={0.4} className="absolute -inset-y-[12%] inset-x-0">
            <BwImage asset={image} sizes="100vw" priority />
          </Parallax>
          <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/60 to-ink/30" />
        </div>
        <Container className="relative">
          <Title intro={intro} />
        </Container>
      </section>
    );
  }

  return (
    <section className="overflow-hidden bg-ink pb-16 pt-32 text-paper md:pb-24 md:pt-40">
      <Container>
        <Title intro={intro} />
      </Container>
      <div className="mt-14 grid h-[55svh] min-h-[320px] grid-cols-3 md:mt-20">
        {intro.images.slice(0, 3).map((image, index) => (
          <div
            key={image.src}
            className={`relative overflow-hidden ${index === 1 ? "-mx-[6%]" : ""}`}
            style={{ clipPath: STRIP_SHAPES[index] }}
          >
            <Parallax speed={index === 1 ? -0.5 : 0.5} className="absolute -inset-y-[10%] inset-x-0">
              <BwImage asset={image} sizes="40vw" priority />
            </Parallax>
          </div>
        ))}
      </div>
    </section>
  );
}
