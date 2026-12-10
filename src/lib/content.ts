/**
 * The only way pages and sections read content.
 * Stage 2 replaces these bodies with Payload queries; the signatures stay the same.
 */
import { aboutContent } from "@/cms/seed/data/about";
import { contactContent } from "@/cms/seed/data/contact";
import { eventProgrammes, eventsContent, wordForToday } from "@/cms/seed/data/events";
import { homeContent } from "@/cms/seed/data/home";
import { mediaPage } from "@/cms/seed/data/media";
import { pageIntros } from "@/cms/seed/data/pages";
import { shopContent, shopItems } from "@/cms/seed/data/shop";
import { siteSettings, socialLinks } from "@/cms/seed/data/site";
import { teachings } from "@/cms/seed/data/teachings";
import type {
  AboutContent,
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
  WordForToday,
} from "@/content/types";

export async function getSiteSettings(): Promise<SiteSettings> {
  return siteSettings;
}

export async function getSocialLinks(): Promise<SocialLink[]> {
  return socialLinks;
}

export async function getHomeContent(): Promise<HomeContent> {
  return homeContent;
}

export async function getAboutContent(): Promise<AboutContent> {
  return aboutContent;
}

export async function getContactContent(): Promise<ContactContent> {
  return contactContent;
}

export async function getTeachings(): Promise<Teaching[]> {
  return teachings;
}

export async function getWordForToday(): Promise<WordForToday> {
  return wordForToday;
}

export async function getEventsContent(): Promise<EventsContent> {
  return eventsContent;
}

/** In menu order. */
export async function getEventProgrammes(): Promise<EventProgramme[]> {
  return eventProgrammes;
}

/** `undefined` for an unknown slug. */
export async function getEventProgramme(slug: string): Promise<EventProgramme | undefined> {
  return eventProgrammes.find((programme) => programme.slug === slug);
}

export async function getMediaPageContent(): Promise<MediaPageContent> {
  return mediaPage;
}

export async function getPageIntro(page: PlaceholderPage): Promise<PageIntro> {
  return pageIntros[page];
}

export async function getShopContent(): Promise<ShopContent> {
  return shopContent;
}

export async function getShopItems(): Promise<ShopItem[]> {
  return shopItems;
}

/** `undefined` for an unknown slug. */
export async function getShopItem(slug: string): Promise<ShopItem | undefined> {
  return shopItems.find((item) => item.slug === slug);
}
