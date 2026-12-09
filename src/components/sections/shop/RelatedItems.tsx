import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import type { ShopContent, ShopItem } from "@/content/types";
import { BookCard } from "./BookCard";
import { ResourceCard } from "./ResourceCard";

/** "More from Rev. Stella": books as standing covers, courses and series as cards. */
export function RelatedItems({ items, content }: { items: ShopItem[]; content: ShopContent }) {
  if (items.length === 0) return null;
  return (
    <section className="bg-ink py-24 text-paper md:py-32">
      <Container>
        <SplitReveal by="lines" trigger="scroll">
          <AccentHeading parts={content.ui.related} className="text-display-md" />
        </SplitReveal>
        <ul className="mt-14 grid items-start gap-x-6 gap-y-12 sm:grid-cols-2 md:mt-20 md:grid-cols-3">
          {items.map((item, index) => (
            <Reveal as="li" key={item.slug} delay={index * 0.08}>
              {item.kind === "book" ? (
                <BookCard item={item} content={content} tone="dark" />
              ) : (
                <ResourceCard item={item} content={content} />
              )}
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
