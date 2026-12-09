import type { Metadata } from "next";
import { BooksSection } from "@/components/sections/shop/BooksSection";
import { OrderBand } from "@/components/sections/shop/OrderBand";
import { ResourcesSection } from "@/components/sections/shop/ResourcesSection";
import { ShopHero } from "@/components/sections/shop/ShopHero";
import { BuyButton } from "@/components/shop/BuyButton";
import { getShopContent, getShopItem, getShopItems, getSiteSettings } from "@/lib/content";
import { booksNewestFirst, itemsOfKind } from "@/lib/shop";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getShopContent();
  return { title: "Shop", description: content.description };
}

export default async function ShopPage() {
  const [content, items, site] = await Promise.all([getShopContent(), getShopItems(), getSiteSettings()]);
  const books = booksNewestFirst(items);
  const courses = itemsOfKind(items, "course");
  const series = itemsOfKind(items, "series");
  const featured = (await getShopItem(content.featured.slug)) ?? books[0];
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
          actions={<BuyButton item={featured} content={content} contact={site.contact} />}
        />
      )}
      <BooksSection books={books} content={content} />
      <ResourcesSection courses={courses} series={series} content={content} />
      <OrderBand closing={content.closing} email={site.contact.email} />
    </>
  );
}
