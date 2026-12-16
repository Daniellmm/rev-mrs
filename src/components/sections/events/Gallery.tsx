import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { Photo } from "@/components/ui/Photo";
import type { ImageAsset } from "@/content/types";
import { LABEL_HEADING } from "./section-heading";

/** Photos from past editions. Nothing is drawn when there are none. */
export function Gallery({ images, heading }: { images: ImageAsset[]; heading: string }) {
  if (images.length === 0) return null;
  return (
    <section data-section="programme-gallery" className="bg-ink py-24 text-paper md:py-32">
      <Container>
        <h2 className={LABEL_HEADING}>{heading}</h2>
        <ul className="mt-10 grid grid-cols-2 gap-3 md:mt-14 md:grid-cols-3 md:gap-5">
          {images.map((image, index) => (
            <Reveal as="li" key={`${image.src}-${index}`} delay={(index % 3) * 0.08} className="relative aspect-[4/3] overflow-hidden rounded-sm">
              <Photo asset={image} sizes="(min-width: 768px) 33vw, 50vw" />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
