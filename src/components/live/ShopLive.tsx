"use client";

import { useMemo } from "react";
import { ShopView } from "@/components/views/ShopView";
import type { ShopItem } from "@/content/types";
import { toShopContent, toSiteSettings } from "@/lib/cms/map";
import type * as P from "@/payload-types";
import { LiveBoundary } from "./LiveBoundary";
import { useLiveContent, useLiveGlobal } from "./useLive";

const mapShop = (shopDoc: P.ShopPage, siteDoc: P.SiteSetting) => ({
  content: toShopContent(shopDoc, true),
  contact: toSiteSettings(siteDoc).contact,
});

/** The Shop page in the dashboard's Live Preview, following the form as it is typed. */
export function ShopLive({ shopDoc, siteDoc, items }: { shopDoc: P.ShopPage; siteDoc: P.SiteSetting; items: ShopItem[] }) {
  const liveShop = useLiveGlobal("shop-page", shopDoc);
  const liveSite = useLiveGlobal("site-settings", siteDoc);
  const content = useLiveContent(["shop-page", "site-settings"], [liveShop, liveSite], () => mapShop(liveShop, liveSite));
  // What the server drew: shown if the live content fails while drawing.
  const first = useMemo(() => mapShop(shopDoc, siteDoc), [shopDoc, siteDoc]);

  return (
    <LiveBoundary resetKey={content} fallback={<ShopView {...first} items={items} />}>
      <ShopView {...content} items={items} />
    </LiveBoundary>
  );
}
