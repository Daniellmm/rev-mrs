import type { AboutContent, SiteSettings } from "@/content/types";
import { MaskReveal } from "@/components/motion/MaskReveal";
import { Parallax } from "@/components/motion/Parallax";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { BwImage } from "@/components/ui/BwImage";
import { Container } from "@/components/ui/Container";

/**
 * Memorial-poster collage: the portrait in the middle, ministry moments scattered
 * around it. Positions are percentages of the collage box, so the tiles keep
 * clear of the portrait (which spans 35%–65%) at every desktop width.
 */
const DESKTOP_TILES = [
  { box: "left-[2%] top-[3%] w-[16%] aspect-[3/4]", speed: -0.6 },
  { box: "left-[20%] top-[15%] w-[11%] aspect-square", speed: 0.4 },
  { box: "left-[4%] top-[56%] w-[13%] aspect-[4/5]", speed: 0.5 },
  { box: "left-[20%] top-[64%] w-[12%] aspect-[3/4]", speed: -0.3 },
  { box: "right-[3%] top-[1%] w-[13%] aspect-[4/5]", speed: 0.5 },
  { box: "right-[18%] top-[18%] w-[12%] aspect-[3/4]", speed: -0.4 },
  { box: "right-[2%] top-[50%] w-[16%] aspect-[4/3]", speed: -0.6 },
  { box: "right-[21%] top-[70%] w-[10%] aspect-square", speed: 0.3 },
];

export function AboutHero({
  hero,
  wordmark,
}: {
  hero: AboutContent["hero"];
  wordmark: SiteSettings["wordmark"];
}) {
  return (
    <section className="relative overflow-hidden bg-ink pb-20 pt-28 text-paper md:pb-28 lg:pt-32">
      <Container>
        {/* Mobile and tablet: four tiles in a 2×2 grid above the portrait. */}
        <div aria-hidden="true" className="grid grid-cols-2 gap-3 lg:hidden">
          {hero.collage.slice(0, 4).map((image) => (
            <div key={image.src} className="relative aspect-[4/3] overflow-hidden opacity-70">
              <BwImage asset={{ ...image, alt: "" }} sizes="50vw" />
            </div>
          ))}
        </div>

        {/* One portrait for every width: in flow on mobile, centred in the collage box on desktop. */}
        <div className="relative mt-6 lg:mt-0 lg:h-[clamp(540px,44vw,720px)]">
          <div aria-hidden="true" className="hidden lg:block">
            {hero.collage.slice(0, DESKTOP_TILES.length).map((image, index) => (
              <div key={image.src} className={`absolute ${DESKTOP_TILES[index].box}`}>
                <Parallax speed={DESKTOP_TILES[index].speed} className="relative h-full w-full">
                  <div className="relative h-full w-full overflow-hidden opacity-70">
                    <BwImage asset={{ ...image, alt: "" }} sizes="16vw" />
                  </div>
                </Parallax>
              </div>
            ))}
          </div>
          <div className="relative mx-auto aspect-[4/5] w-[78%] max-w-md lg:absolute lg:left-[35%] lg:top-0 lg:w-[30%] lg:max-w-none">
            <MaskReveal trigger="load" className="relative h-full w-full overflow-hidden bg-neutral-900">
              <BwImage asset={hero.portrait} sizes="(min-width: 1024px) 30vw, 75vw" priority />
            </MaskReveal>
          </div>
        </div>

        <div className="relative mt-10 text-center lg:-mt-[4vw]">
          <SplitReveal by="chars" trigger="load">
            <h1 className="whitespace-nowrap font-display text-display-xl uppercase">
              <span className="sr-only">About </span>
              {wordmark.caps}{" "}
              <em className="font-accent text-[1.05em] font-normal normal-case italic">{wordmark.accent}</em>
            </h1>
          </SplitReveal>
          <Reveal trigger="load" delay={0.8}>
            <p className="mx-auto mt-6 max-w-xl font-accent text-2xl italic text-paper/80 md:text-3xl">{hero.line}</p>
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
