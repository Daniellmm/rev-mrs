/**
 * The only way pages and sections read content. Each getter is cached until the dashboard
 * clears one of its tags (spec §3.3); in Draft Mode it reads the latest drafts and caches nothing.
 */
import { cacheLife, cacheTag } from "next/cache";
import { draftMode } from "next/headers";
import type {
  AboutContent,
  AudioMessage,
  ContactContent,
  EventProgramme,
  EventsContent,
  HomeContent,
  MediaPageContent,
  PageIntro,
  PlaceholderPage,
  ShopContent,
  ShopItem,
  SiteSettings,
  SocialLink,
  Teaching,
  VideoOverride,
  WordForToday,
} from "@/content/types";
import { getCms } from "./cms/client";
import {
  queryAbout,
  queryAudioMessages,
  queryContact,
  queryEventProgramme,
  queryEventProgrammes,
  queryEventsContent,
  queryHome,
  queryMediaPage,
  queryPageIntro,
  queryShopContent,
  queryShopItem,
  queryShopItems,
  querySiteSettings,
  querySocialLinks,
  queryTeachings,
  queryVideoOverrides,
  queryWordForToday,
} from "./cms/queries";

/** Read inside each cached getter, which Next allows for Draft Mode alone. */
async function isDraft(): Promise<boolean> {
  return (await draftMode()).isEnabled;
}

export async function getSiteSettings(): Promise<SiteSettings> {
  "use cache";
  cacheLife("max");
  cacheTag("site-settings");
  return querySiteSettings(await getCms(), await isDraft());
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  "use cache";
  cacheLife("max");
  cacheTag("site-settings");
  return querySocialLinks(await getCms(), await isDraft());
}

export async function getHomeContent(): Promise<HomeContent> {
  "use cache";
  cacheLife("max");
  cacheTag("home", "images");
  return queryHome(await getCms(), await isDraft());
}

export async function getAboutContent(): Promise<AboutContent> {
  "use cache";
  cacheLife("max");
  cacheTag("about", "shop-items", "images");
  return queryAbout(await getCms(), await isDraft());
}

export async function getContactContent(): Promise<ContactContent> {
  "use cache";
  cacheLife("max");
  cacheTag("contact");
  return queryContact(await getCms(), await isDraft());
}

export async function getTeachings(): Promise<Teaching[]> {
  "use cache";
  cacheLife("max");
  cacheTag("home", "shop-items", "images");
  return queryTeachings(await getCms(), await isDraft());
}

export async function getWordForToday(): Promise<WordForToday> {
  "use cache";
  cacheLife("max");
  cacheTag("word-for-today", "images");
  return queryWordForToday(await getCms(), await isDraft());
}

export async function getEventsContent(): Promise<EventsContent> {
  "use cache";
  cacheLife("max");
  cacheTag("events-page", "images");
  return queryEventsContent(await getCms(), await isDraft());
}

/** In menu order. */
export async function getEventProgrammes(): Promise<EventProgramme[]> {
  "use cache";
  cacheLife("max");
  cacheTag("event-programmes", "images");
  return queryEventProgrammes(await getCms(), await isDraft());
}

/** `undefined` for an unknown slug. */
export async function getEventProgramme(slug: string): Promise<EventProgramme | undefined> {
  "use cache";
  cacheLife("max");
  cacheTag("event-programmes", "images");
  return queryEventProgramme(await getCms(), await isDraft(), slug);
}

export async function getMediaPageContent(): Promise<MediaPageContent> {
  "use cache";
  cacheLife("max");
  cacheTag("media-page");
  return queryMediaPage(await getCms(), await isDraft());
}

/** Keyed by YouTube ID. */
export async function getVideoOverrides(): Promise<Record<string, VideoOverride>> {
  "use cache";
  cacheLife("max");
  cacheTag("video-edits", "images");
  return queryVideoOverrides(await getCms(), await isDraft());
}

/** Newest first. The site's audio player reads them on every page. */
export async function getAudioMessages(): Promise<AudioMessage[]> {
  "use cache";
  cacheLife("max");
  cacheTag("audio-messages");
  return queryAudioMessages(await getCms(), await isDraft());
}

export async function getPageIntro(page: PlaceholderPage): Promise<PageIntro> {
  "use cache";
  cacheLife("max");
  cacheTag("events-page", "images");
  return queryPageIntro(await getCms(), await isDraft(), page);
}

export async function getShopContent(): Promise<ShopContent> {
  "use cache";
  cacheLife("max");
  cacheTag("shop-page", "shop-items");
  return queryShopContent(await getCms(), await isDraft());
}

export async function getShopItems(): Promise<ShopItem[]> {
  "use cache";
  cacheLife("max");
  cacheTag("shop-items", "images");
  return queryShopItems(await getCms(), await isDraft());
}

/** `undefined` for an unknown slug. */
export async function getShopItem(slug: string): Promise<ShopItem | undefined> {
  "use cache";
  cacheLife("max");
  cacheTag("shop-items", "images");
  return queryShopItem(await getCms(), await isDraft(), slug);
}
