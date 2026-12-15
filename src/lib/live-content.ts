/**
 * Raw draft documents for the dashboard's instant live preview. Each returns
 * null outside Draft Mode, so visitors' pages render no live code.
 * Draft Mode is read inside each cached getter, which Next allows.
 */
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import type * as P from "@/payload-types";
import { getCms } from "./cms/client";
import type { LiveSlug } from "./cms/live";
import { queryAboutBooks } from "./cms/queries";

export type GlobalDoc<S extends LiveSlug> = {
  home: P.Home;
  about: P.About;
  contact: P.Contact;
  "events-page": P.EventsPage;
  "shop-page": P.ShopPage;
  "media-page": P.MediaPage;
  "site-settings": P.SiteSetting;
  "word-for-today": P.WordForToday;
}[S];

export async function getLiveGlobal<S extends LiveSlug>(slug: S): Promise<GlobalDoc<S> | null> {
  "use cache";
  cacheLife("max");
  cacheTag(slug, "images", "shop-items");
  if (!(await draftMode()).isEnabled) return null;
  const payload = await getCms();
  return (await payload.findGlobal({ slug, draft: true, depth: 2 })) as GlobalDoc<S>;
}

export async function getLiveAboutBooks(): Promise<P.ShopItem[] | null> {
  "use cache";
  cacheLife("max");
  cacheTag("shop-items", "images");
  if (!(await draftMode()).isEnabled) return null;
  return queryAboutBooks(await getCms(), true);
}
