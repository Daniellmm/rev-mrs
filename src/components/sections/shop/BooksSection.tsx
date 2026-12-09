import { Reveal } from "@/components/motion/Reveal";
import { SplitReveal } from "@/components/motion/SplitReveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import type { ShopContent, ShopItem } from "@/content/types";
import { titleCount } from "@/lib/shop";
import { BookCard } from "./BookCard";

/** "The Library": every book, newest first, on the light paper background. */
export function BooksSection({ books, content }: { books: ShopItem[]; content: ShopContent }) {
  if (books.length === 0) return null;
  const section = content.sections.books;
  return (
    <section id="books" className="paper scroll-mt-28 py-24 md:py-36">
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <SplitReveal by="lines" trigger="scroll">
            <AccentHeading parts={section.heading} className="text-display-md" />
          </SplitReveal>
          <SectionLabel>{titleCount(books.length, section.count)}</SectionLabel>
        </div>
        <ul className="mt-14 grid grid-cols-2 gap-x-5 gap-y-14 md:mt-20 md:grid-cols-3 md:gap-x-10 md:gap-y-20">
          {books.map((item, index) => (
            <Reveal as="li" key={item.slug} delay={(index % 3) * 0.08}>
              <BookCard item={item} content={content} />
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}
