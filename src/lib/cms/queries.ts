/**
 * One query per content getter. With `draft` (Draft Mode) they read the latest drafts;
 * without it, only what has been published.
 */
import type { Payload, Where } from "payload";
import type * as P from "@/payload-types";
import type {
  AboutContent,
  AudioMessage,
  ContactContent,
  EventItem,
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
import {
  mapShowable,
  toAbout,
  toAudioMessage,
  toContact,
  toEventItem,
  toEventProgramme,
  toEventsContent,
  toHome,
  toMediaPage,
  toPageIntro,
  toShopContent,
  toShopItem,
  toSiteSettings,
  toSocialLinks,
  toTeachings,
  toVideoOverrides,
  toWordForToday,
} from "./map";

const PUBLISHED: Where = { _status: { equals: "published" } };

/** Adds "published only" to `where` unless previewing drafts. */
function visible(draft: boolean, where?: Where): Where | undefined {
  if (draft) return where;
  return where ? { and: [PUBLISHED, where] } : PUBLISHED;
}

const global = <S extends "site-settings" | "home" | "word-for-today" | "about" | "contact" | "events-page" | "shop-page" | "media-page">(
  payload: Payload,
  draft: boolean,
  slug: S,
) => payload.findGlobal({ slug, draft, depth: 2 });

export async function querySiteSettings(payload: Payload, draft: boolean): Promise<SiteSettings> {
  return toSiteSettings(await global(payload, draft, "site-settings"));
}

export async function querySocialLinks(payload: Payload, draft: boolean): Promise<SocialLink[]> {
  return toSocialLinks(await global(payload, draft, "site-settings"));
}

export async function queryHome(payload: Payload, draft: boolean): Promise<HomeContent> {
  return toHome(await global(payload, draft, "home"));
}

export async function queryTeachings(payload: Payload, draft: boolean): Promise<Teaching[]> {
  return toTeachings(await global(payload, draft, "home"), draft);
}

export async function queryWordForToday(payload: Payload, draft: boolean): Promise<WordForToday> {
  return toWordForToday(await global(payload, draft, "word-for-today"));
}

/** The books the About page lists, as Payload returns them. */
export async function queryAboutBooks(payload: Payload, draft: boolean): Promise<P.ShopItem[]> {
  const books = await payload.find({
    collection: "shop-items",
    draft,
    depth: 2,
    pagination: false,
    where: visible(draft, { kind: { equals: "book" } }),
    sort: "id",
  });
  return books.docs;
}

export async function queryAbout(payload: Payload, draft: boolean): Promise<AboutContent> {
  const [about, books] = await Promise.all([global(payload, draft, "about"), queryAboutBooks(payload, draft)]);
  return toAbout(about, books, draft);
}

export async function queryContact(payload: Payload, draft: boolean): Promise<ContactContent> {
  return toContact(await global(payload, draft, "contact"));
}

export async function queryEventsContent(payload: Payload, draft: boolean): Promise<EventsContent> {
  return toEventsContent(await global(payload, draft, "events-page"));
}

const PAGE_GLOBALS = { events: "events-page" } as const satisfies Record<PlaceholderPage, string>;

export async function queryPageIntro(payload: Payload, draft: boolean, page: PlaceholderPage): Promise<PageIntro> {
  return toPageIntro(await global(payload, draft, PAGE_GLOBALS[page]));
}

/** In menu order: the order editors drag them into. */
export async function queryEventProgrammes(payload: Payload, draft: boolean): Promise<EventProgramme[]> {
  const { docs } = await payload.find({ collection: "event-programmes", draft, depth: 2, pagination: false, where: visible(draft), sort: "_order" });
  return mapShowable(docs, toEventProgramme, draft);
}

/** `undefined` for an unknown slug. */
export async function queryEventProgramme(payload: Payload, draft: boolean, slug: string): Promise<EventProgramme | undefined> {
  const { docs } = await payload.find({
    collection: "event-programmes",
    draft,
    depth: 2,
    pagination: false,
    where: visible(draft, { slug: { equals: slug } }),
  });
  return docs[0] && toEventProgramme(docs[0]);
}

/** Soonest first. */
export async function queryEventDates(payload: Payload, draft: boolean): Promise<EventItem[]> {
  const { docs } = await payload.find({ collection: "event-dates", draft, depth: 2, pagination: false, where: visible(draft), sort: "startsAt" });
  return mapShowable(docs, (doc) => toEventItem(doc, draft), draft);
}

export async function queryShopContent(payload: Payload, draft: boolean): Promise<ShopContent> {
  return toShopContent(await global(payload, draft, "shop-page"), draft);
}

/** In the order they were created. */
export async function queryShopItems(payload: Payload, draft: boolean): Promise<ShopItem[]> {
  const { docs } = await payload.find({ collection: "shop-items", draft, depth: 2, pagination: false, where: visible(draft), sort: "id" });
  return mapShowable(docs, toShopItem, draft);
}

/** `undefined` for an unknown slug. */
export async function queryShopItem(payload: Payload, draft: boolean, slug: string): Promise<ShopItem | undefined> {
  const { docs } = await payload.find({
    collection: "shop-items",
    draft,
    depth: 2,
    pagination: false,
    where: visible(draft, { slug: { equals: slug } }),
  });
  return docs[0] && toShopItem(docs[0]);
}

export async function queryMediaPage(payload: Payload, draft: boolean): Promise<MediaPageContent> {
  return toMediaPage(await global(payload, draft, "media-page"));
}

export async function queryVideoOverrides(payload: Payload, draft: boolean): Promise<Record<string, VideoOverride>> {
  const { docs } = await payload.find({ collection: "video-edits", draft, depth: 2, pagination: false, where: visible(draft) });
  return toVideoOverrides(docs, draft);
}

/** Newest first. */
export async function queryAudioMessages(payload: Payload, draft: boolean): Promise<AudioMessage[]> {
  const { docs } = await payload.find({ collection: "audio-messages", draft, depth: 2, pagination: false, where: visible(draft), sort: "-recordedAt" });
  return mapShowable(docs, toAudioMessage, draft);
}
