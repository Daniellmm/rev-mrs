import Link from "next/link";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { CoverTilt } from "@/components/shop/CoverTilt";
import { ItemCover } from "@/components/shop/ItemCover";
import { PurchasePanel } from "@/components/shop/PurchasePanel";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ShopContent, ShopItem, SiteSettings } from "@/content/types";
import { itemLabel } from "@/lib/shop";

/**
 * The item page's top: the tilted cover (held in view on desktop) beside the title, formats and Buy.
 * `overflow-x-clip`, not hidden: hidden would make the section a scroll container and stop the cover sticking.
 */
export function ItemTop({
  item,
  content,
  contact,
}: {
  item: ShopItem;
  content: ShopContent;
  contact: SiteSettings["contact"];
}) {
  const words = content.kinds[item.kind];
  return (
    <section className="relative overflow-x-clip bg-ink pb-20 pt-32 text-paper md:pb-28 md:pt-40">
      <Container className="grid gap-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-20">
        <div className="relative flex justify-center lg:sticky lg:top-28 lg:self-start">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(228,22,32,0.28),transparent)]"
          />
          <CoverTilt className="relative w-[min(62vw,280px)] lg:w-[min(30vw,400px)]">
            <ItemCover
              item={item}
              author={content.coverAuthor}
              mark={item.kind === "book" ? undefined : words.label}
              size="hero"
            />
          </CoverTilt>
        </div>

        <div className="lg:pt-4">
          <Link
            href="/shop"
            className="inline-flex items-center gap-2 font-sans text-sm text-paper/70 transition-colors hover:text-paper"
          >
            <span aria-hidden="true">←</span>
            {content.ui.back}
          </Link>
          <SectionLabel className="mt-10">{itemLabel(item, words.label)}</SectionLabel>
          <SplitReveal by="chars" trigger="load" className="mt-5">
            <AccentHeading as="h1" parts={item.heading} className="text-display-md" />
          </SplitReveal>
          <Reveal trigger="load" delay={0.4}>
            <p className="mt-6 max-w-xl font-accent text-2xl italic text-paper/80 md:text-3xl">{item.blurb}</p>
          </Reveal>
          <Reveal trigger="load" delay={0.6}>
            <PurchasePanel item={item} content={content} contact={contact} />
          </Reveal>
        </div>
      </Container>
    </section>
  );
}
