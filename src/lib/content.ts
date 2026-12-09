/**
 * The only way pages and sections read content.
 * Stage 2 replaces these bodies with Sanity queries; the signatures stay the same.
 */
import { aboutContent } from "@/content/about";
import { contactContent } from "@/content/contact";
import { eventProgrammes, eventsContent, wordForToday } from "@/content/events";
import { homeContent } from "@/content/home";
import { pageIntros } from "@/content/pages";
import { shopContent, shopItems } from "@/content/shop";
import { siteSettings, socialLinks } from "@/content/site";
import { teachings } from "@/content/teachings";
import type {
  AboutContent,
  ContactContent,
  EventProgramme,
  EventsContent,
  HomeContent,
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
