import { BooksSection } from "@/components/sections/shop/BooksSection";
import { OrderBand } from "@/components/sections/shop/OrderBand";
import { ResourcesSection } from "@/components/sections/shop/ResourcesSection";
import { ShopHero } from "@/components/sections/shop/ShopHero";
import { BuyButton } from "@/components/shop/BuyButton";
import type { ShopContent, ShopItem, SiteSettings } from "@/content/types";
import { booksNewestFirst, itemsOfKind, pickFeatured } from "@/lib/shop";

/** The Shop page's sections, drawn from mapped content for visitors and the live preview alike. */
export function ShopView({ content, items, contact }: { content: ShopContent; items: ShopItem[]; contact: SiteSettings["contact"] }) {
  const books = booksNewestFirst(items);
  const courses = itemsOfKind(items, "course");
  const series = itemsOfKind(items, "series");
  const featured = pickFeatured(items, content.featured.slug);
  const { sections } = content;
  const jump = [
    { label: sections.books.label, href: "#books", show: books.length > 0 },
    { label: sections.resources.courses, href: "#courses", show: courses.length > 0 },
    { label: sections.resources.series, href: "#series", show: series.length > 0 },
  ]
    .filter((link) => link.show)
    .map(({ label, href }) => ({ label, href }));

  return (
    <>
      <h1 className="sr-only">{content.title}</h1>
      {featured && (
        <ShopHero
          item={featured}
          content={content}
          jump={jump}
          actions={<BuyButton item={featured} content={content} contact={contact} />}
        />
      )}
      <BooksSection books={books} content={content} />
      <ResourcesSection courses={courses} series={series} content={content} />
      <OrderBand closing={content.closing} email={contact.email} />
    </>
  );
}
