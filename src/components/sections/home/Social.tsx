import type { HomeContent, SocialLink } from "@/content/types";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Photo } from "@/components/ui/Photo";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { SocialIcon } from "@/components/ui/SocialIcon";

/** Collage tiles around the edges (memorial poster reference). Tiles 3–6 only show from `md`. */
const TILES = [
  { box: "left-[3%] top-[6%] w-[30%] md:w-[15%] aspect-[3/4]", speed: -0.6 },
  { box: "right-[3%] bottom-[4%] hidden md:block w-[14%] aspect-[3/4]", speed: -0.4 },
  { box: "right-[1%] top-[30%] hidden lg:block w-[10%] aspect-[4/5]", speed: -0.5 },
  { box: "right-[4%] top-[3%] w-[26%] md:w-[13%] aspect-square", speed: 0.5 },
  { box: "left-[4%] bottom-[6%] hidden md:block w-[12%] aspect-[4/5]", speed: 0.4 },
  { box: "left-[1%] top-[44%] hidden lg:block w-[9%] aspect-square", speed: 0.6 },
];

export function Social({ social, links }: { social: HomeContent["social"]; links: SocialLink[] }) {
  return (
    <section className="relative overflow-hidden bg-ink pt-64 pb-32 text-paper md:py-48">
      <div aria-hidden="true">
        {social.collage.slice(0, TILES.length).map((image, index) => (
          <div key={image.src} className={`absolute ${TILES[index].box}`}>
            <Parallax speed={TILES[index].speed} className="relative h-full w-full">
              <div className="relative h-full w-full overflow-hidden opacity-60">
                <Photo asset={{ ...image, alt: "" }} sizes="(min-width: 768px) 15vw, 30vw" />
              </div>
            </Parallax>
          </div>
        ))}
      </div>

      <Container className="relative z-10">
        <div className="mx-auto max-w-2xl text-center">
          <SectionLabel>{social.label}</SectionLabel>
          <SplitReveal by="lines" trigger="scroll" className="mt-6">
            <AccentHeading parts={social.heading} className="text-display-md" />
          </SplitReveal>
          <Reveal>
            <p className="mt-6 font-sans text-lg text-paper/70">{social.text}</p>
          </Reveal>
        </div>

        <Reveal className="mx-auto mt-16 flex max-w-4xl flex-wrap justify-center gap-3">
          {links.map((link) => (
            <a
              key={link.platform}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`${link.label}, ${link.handle} (opens in a new tab)`}
              className="group flex w-full items-center sm:w-[calc(50%-0.375rem)] lg:w-[calc((100%-1.5rem)/3)] gap-4 rounded-sm border border-paper/15 bg-ink/80 p-5 backdrop-blur-sm transition-colors hover:border-paper/60"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-paper/25">
                <SocialIcon platform={link.platform} />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-sans text-sm font-semibold">{link.label}</span>
                <span className="block truncate font-sans text-sm text-paper/60">{link.handle}</span>
              </span>
              <span aria-hidden="true" className="transition-transform group-hover:translate-x-1">
                →
              </span>
            </a>
          ))}
        </Reveal>
      </Container>
    </section>
  );
}
