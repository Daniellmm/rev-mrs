import type { ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { CoverTilt } from "@/components/shop/CoverTilt";
import { ItemCover } from "@/components/shop/ItemCover";
import { Price } from "@/components/shop/Price";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ShopContent, ShopItem } from "@/content/types";
import { fromPrice, itemLabel } from "@/lib/shop";

/** The featured item with its tilted cover, then pills that jump to the shop's sections. */
export function ShopHero({
  item,
  content,
  jump,
  actions,
}: {
  item: ShopItem;
  content: ShopContent;
  jump: { label: string; href: string }[];
  /** Goes before Details: the Buy button. */
  actions?: ReactNode;
}) {
  const { price, from } = fromPrice(item.formats);
  return (
    <section className="relative overflow-hidden bg-ink pb-16 pt-32 text-paper md:pb-20 md:pt-40">
      <Container className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,0.85fr)] lg:gap-16">
        <div className="relative flex justify-center lg:order-last">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-1/2 top-1/2 h-[140%] w-[140%] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(closest-side,rgba(228,22,32,0.3),transparent)]"
          />
          <CoverTilt className="relative w-[min(62vw,280px)] lg:w-[min(28vw,400px)]">
            <ItemCover
              item={item}
              author={content.coverAuthor}
              mark={item.kind === "book" ? undefined : content.kinds[item.kind].label}
              size="hero"
            />
          </CoverTilt>
        </div>

        <div>
          <Reveal trigger="load">
            <SectionLabel>{itemLabel(item, content.featured.label)}</SectionLabel>
          </Reveal>
          <SplitReveal by="chars" trigger="load" className="mt-6">
            <AccentHeading as="h2" parts={item.heading} className="text-display-lg" />
          </SplitReveal>
          <Reveal trigger="load" delay={0.5}>
            <p className="mt-6 max-w-md font-accent text-2xl italic text-paper/80 md:text-3xl">{item.blurb}</p>
            <Price price={price} from={from ? content.ui.from : undefined} className="mt-6 text-lg" />
            <div className="mt-8 flex flex-wrap gap-3">
              {actions}
              <Button href={`/shop/${item.slug}`} variant="outline-light">
                {content.ui.details}
              </Button>
            </div>
          </Reveal>
        </div>
      </Container>

      {jump.length > 0 && (
        <Container className="relative mt-16 md:mt-24">
          <nav aria-label={content.ui.jumpNav}>
            <ul className="flex flex-wrap gap-3">
              {jump.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    className="inline-flex rounded-full border border-paper/30 px-5 py-2 font-sans text-sm font-medium transition-colors duration-300 hover:bg-paper hover:text-ink"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      )}
    </section>
  );
}
