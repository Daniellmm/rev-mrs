import type { Metadata } from "next";
import { BooksSection } from "@/components/sections/shop/BooksSection";
import { getShopContent, getShopItems } from "@/lib/content";
import { booksNewestFirst } from "@/lib/shop";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getShopContent();
  return { title: "Shop", description: content.description };
}

export default async function ShopPage() {
  const [content, items] = await Promise.all([getShopContent(), getShopItems()]);
  return (
    <>
      <h1 className="sr-only">{content.title}</h1>
      <BooksSection books={booksNewestFirst(items)} content={content} />
    </>
  );
}
