import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { BigQuote } from "@/components/sections/about/BigQuote";
import { ItemAbout } from "@/components/sections/shop/ItemAbout";
import { ItemTop } from "@/components/sections/shop/ItemTop";
import { RelatedItems } from "@/components/sections/shop/RelatedItems";
import { getShopContent, getShopItem, getShopItems, getSiteSettings } from "@/lib/content";
import { relatedItems } from "@/lib/shop";
import { slugParams } from "@/lib/static-params";

/** Every item page is built ahead of time. (Cache Components: no `dynamicParams`; unknown slugs 404.) */
export async function generateStaticParams() {
  return slugParams((await getShopItems()).map(({ slug }) => slug));
}

export async function generateMetadata({ params }: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const item = await getShopItem(slug);
  return item ? { title: item.title, description: item.blurb } : {};
}

/**
 * `params` is read inside Suspense, so every link to an item page shares one prefetched App Shell
 * (Partial Prefetching) and the item streams in after the click. Known slugs are still prerendered
 * whole for first loads. The fallback holds the top section's height so nothing jumps.
 */
export default function ShopItemPage({ params }: PageProps<"/shop/[slug]">) {
  return (
    <Suspense fallback={<section aria-hidden="true" className="min-h-svh bg-ink" />}>
      <ShopItem params={params} />
    </Suspense>
  );
}

async function ShopItem({ params }: { params: PageProps<"/shop/[slug]">["params"] }) {
  const { slug } = await params;
  const [item, items, content, site] = await Promise.all([
    getShopItem(slug),
    getShopItems(),
    getShopContent(),
    getSiteSettings(),
  ]);
  if (!item) notFound();
  const words = content.kinds[item.kind];

  return (
    <>
      <ItemTop item={item} content={content} contact={site.contact} />
      <ItemAbout item={item} words={words} lead={content.ui.aboutLead} />
      {item.excerpt && <BigQuote quote={item.excerpt} caption={`${content.ui.excerptLead} ${words.noun}`} />}
      <RelatedItems items={relatedItems(items, item)} content={content} />
    </>
  );
}
