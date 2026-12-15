import type { Metadata } from "next";
import { ShopLive } from "@/components/live/ShopLive";
import { ShopView } from "@/components/views/ShopView";
import { getShopContent, getShopItems, getSiteSettings } from "@/lib/content";
import { getLiveGlobal } from "@/lib/live-content";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getShopContent();
  return { title: "Shop", description: content.description };
}

export default async function ShopPage() {
  const [content, items, site, shopDoc, siteDoc] = await Promise.all([
    getShopContent(),
    getShopItems(),
    getSiteSettings(),
    getLiveGlobal("shop-page"),
    getLiveGlobal("site-settings"),
  ]);
  // In Draft Mode the page follows the dashboard's form; visitors get the same view, drawn here.
  if (shopDoc && siteDoc) return <ShopLive shopDoc={shopDoc} siteDoc={siteDoc} items={items} />;
  return <ShopView content={content} items={items} contact={site.contact} />;
}
