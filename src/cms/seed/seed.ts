/**
 * Fills an empty database with today's content (spec §6): the first admin, the images, the
 * collections, then every global. It refuses to touch a database that has content unless
 * `reset` is set, so it can never overwrite the church's live content by accident.
 */
import path from "node:path";
import type { CollectionSlug, Payload } from "payload";
import type { BuyOption, ImageAsset, RichHeading } from "@/content/types";
import { siteUi } from "@/content/ui";
import { formatAccentHeading, joinLines, joinParagraphs } from "@/lib/cms/text";
import type { SupportedTimezones, User } from "@/payload-types";
import { aboutContent } from "./data/about";
import { contactContent } from "./data/contact";
import { eventProgrammes, events, eventsContent, wordForToday } from "./data/events";
import { homeContent } from "./data/home";
import { audioMessages, mediaPage, videoOverrides } from "./data/media";
import { pageIntros } from "./data/pages";
import { shopContent, shopItems } from "./data/shop";
import { siteSettings, socialLinks } from "./data/site";
import { teachings } from "./data/teachings";

export class SeedRefusedError extends Error {
  constructor() {
    super(
      "The database already has content (users or shop items), so the seed stopped without changing anything. " +
        "To delete everything, users included, and seed again, run it with --reset.",
    );
    this.name = "SeedRefusedError";
  }
}

/** Where the seed's image and audio files live; their `src` paths are relative to it. */
export const SEED_ASSETS_DIR = "src/cms/seed/assets";

export type SeedOptions = {
  /** Delete every document first, users included. */
  reset: boolean;
  /** The folder image and audio `src` paths are relative to. */
  assetsDir: string;
  admin: { email: string; password: string };
};

/** Every write skips cache clearing: there is no Next server to clear. */
const context = { disableRevalidate: true };
const published = "published" as const;
const timeZone = siteUi.timeZone as SupportedTimezones;
const heading = (value: RichHeading) => formatAccentHeading(value);

/** Every image the seeded content shows, once per source path, in the order first met. */
export function seedImages(): ImageAsset[] {
  const found = new Map<string, ImageAsset>();
  const visit = (value: unknown): void => {
    if (Array.isArray(value)) value.forEach(visit);
    else if (value && typeof value === "object") {
      const record = value as Record<string, unknown>;
      if (typeof record.src === "string" && typeof record.alt === "string") {
        if (!found.has(record.src)) found.set(record.src, { src: record.src, alt: record.alt });
      } else Object.values(record).forEach(visit);
    }
  };
  visit([shopItems, aboutContent, homeContent, teachings, eventProgrammes, events, wordForToday, pageIntros, videoOverrides]);
  return [...found.values()];
}

export async function seed(payload: Payload, { reset, assetsDir, admin }: SeedOptions): Promise<void> {
  if (reset) await deleteEverything(payload);
  else if (await hasContent(payload)) throw new SeedRefusedError();

  // The admin comes first: Payload validates a global's relationship filters with access control
  // on and without the Local API's override, so the globals are written as this user.
  const user = await payload.create({ collection: "users", data: { name: "Admin", role: "admin", ...admin }, context });
  const imageId = await uploadImages(payload, assetsDir);
  const itemId = await createShopItems(payload, imageId);
  const programmeId = await createProgrammes(payload, imageId);
  await createEventDates(payload, imageId, programmeId);
  await createVideoEdits(payload, imageId);
  await createAudioMessages(payload, assetsDir);
  await writeGlobals(payload, user, imageId, itemId);
}

async function hasContent(payload: Payload): Promise<boolean> {
  const [users, items] = await Promise.all([payload.count({ collection: "users" }), payload.count({ collection: "shop-items" })]);
  return users.totalDocs > 0 || items.totalDocs > 0;
}

/** Every collection, Images last; their files go with them. The pages are rewritten afterwards. */
async function deleteEverything(payload: Payload): Promise<void> {
  const slugs = payload.config.collections
    .map((collection) => collection.slug as CollectionSlug)
    .filter((slug) => slug !== "payload-migrations" && slug !== "images");
  for (const collection of [...slugs, "images" as const]) {
    const { errors } = await payload.delete({
      collection,
      where: { id: { exists: true } },
      context: { ...context, skipImageUsageCheck: true },
    });
    if (errors.length > 0) {
      throw new Error(`Could not delete every document in ${collection}: ${errors.map((error) => error.message).join("; ")}`);
    }
  }
}

type Lookup<K> = (key: K) => number;

function lookup<K>(ids: Map<string, number>, key: (value: K) => string, what: string): Lookup<K> {
  return (value) => {
    const id = ids.get(key(value));
    if (id === undefined) throw new Error(`The seed has no ${what} ${key(value)}`);
    return id;
  };
}

async function uploadImages(payload: Payload, assetsDir: string): Promise<Lookup<ImageAsset>> {
  const ids = new Map<string, number>();
  for (const image of seedImages()) {
    const doc = await payload.create({
      collection: "images",
      data: { alt: image.alt },
      filePath: path.join(assetsDir, image.src),
      context,
    });
    ids.set(image.src, doc.id);
  }
  return lookup(ids, (image) => image.src, "image");
}

function buyBlock(option: BuyOption) {
  const detail = option.detail ?? null;
  switch (option.kind) {
    case "store":
      return { blockType: "store" as const, label: option.label, detail, href: option.href };
    case "whatsapp":
      return { blockType: "whatsapp" as const, label: option.label, detail };
    case "email":
      return { blockType: "email" as const, label: option.label, detail };
  }
}

/** Books get their mockup from About, where it is told once per book. */
async function createShopItems(payload: Payload, imageId: Lookup<ImageAsset>): Promise<Lookup<string>> {
  const mockups = new Map(aboutContent.books.items.map((book) => [book.id, book.image]));
  const ids = new Map<string, number>();
  for (const item of shopItems) {
    const mockup = mockups.get(item.slug);
    const doc = await payload.create({
      collection: "shop-items",
      data: {
        kind: item.kind,
        slug: item.slug,
        heading: heading(item.heading),
        blurb: item.blurb,
        year: item.year,
        meta: item.meta ?? null,
        cover: item.cover,
        image: item.image ? imageId(item.image) : null,
        mockup: mockup ? imageId(mockup) : null,
        formats: item.formats.map((format) => ({
          label: format.label,
          priceNgn: format.price.ngn,
          priceUsd: format.price.usd,
          note: format.note ?? null,
          buy: format.buy.map(buyBlock),
        })),
        description: joinParagraphs(item.description),
        details: item.details.map(({ label, value }) => ({ label, value })),
        contents: item.contents ? joinLines(item.contents) : null,
        excerpt: item.excerpt ? heading(item.excerpt) : null,
        _status: published,
      },
      context,
    });
    ids.set(item.slug, doc.id);
  }
  return lookup(ids, (slug) => slug, "shop item");
}

/** In menu order, which becomes their drag order. */
async function createProgrammes(payload: Payload, imageId: Lookup<ImageAsset>): Promise<Lookup<string>> {
  const ids = new Map<string, number>();
  for (const programme of eventProgrammes) {
    const doc = await payload.create({
      collection: "event-programmes",
      data: {
        slug: programme.slug,
        heading: heading(programme.heading),
        short: programme.short ?? null,
        blurb: programme.blurb,
        image: imageId(programme.image),
        about: joinParagraphs(programme.about),
        faqs: programme.faqs.map(({ question, answer }) => ({ question, answer })),
        gallery: programme.gallery.map(imageId),
        _status: published,
      },
      context,
    });
    ids.set(programme.slug, doc.id);
  }
  return lookup(ids, (slug) => slug, "programme");
}

async function createEventDates(payload: Payload, imageId: Lookup<ImageAsset>, programmeId: Lookup<string>): Promise<void> {
  for (const event of events) {
    await payload.create({
      collection: "event-dates",
      data: {
        title: event.title,
        startsAt: event.startsAt,
        startsAt_tz: timeZone,
        location: event.location,
        image: imageId(event.image),
        programme: event.programme ? programmeId(event.programme) : null,
        ...(event.endsAt ? { endsAt: event.endsAt, endsAt_tz: timeZone } : {}),
        venue: event.venue ?? null,
        description: event.description ?? null,
        registration: event.registration,
        _status: published,
      },
      context,
    });
  }
}

async function createVideoEdits(payload: Payload, imageId: Lookup<ImageAsset>): Promise<void> {
  for (const [youtubeId, edit] of Object.entries(videoOverrides)) {
    const frame = edit.frame;
    await payload.create({
      collection: "video-edits",
      data: {
        youtubeId,
        title: edit.title ?? null,
        heading: edit.heading ? heading(edit.heading) : null,
        summary: edit.summary ?? null,
        frame: frame === undefined ? null : typeof frame === "number" ? (`still-${frame}` as const) : "custom",
        customImage: typeof frame === "object" ? imageId(frame) : null,
        previewStart: edit.previewStart ?? null,
        hidden: edit.hidden ?? false,
        _status: published,
      },
      context,
    });
  }
}

/**
 * Uploading sets each duration from its file. The placeholder files are short, so the
 * duration the cards show today is written afterwards, without a file.
 */
async function createAudioMessages(payload: Payload, assetsDir: string): Promise<void> {
  for (const message of audioMessages) {
    const doc = await payload.create({
      collection: "audio-messages",
      data: {
        title: message.title,
        heading: heading(message.heading),
        recordedAt: message.recordedAt,
        recordedAt_tz: timeZone,
        cover: message.cover,
        placeholder: message.placeholder ?? false,
        _status: published,
      },
      filePath: path.join(assetsDir, message.src),
      context,
    });
    await payload.update({
      collection: "audio-messages",
      id: doc.id,
      data: { duration: message.duration, _status: published },
      context,
    });
  }
}

async function writeGlobals(payload: Payload, user: User, imageId: Lookup<ImageAsset>, itemId: Lookup<string>): Promise<void> {
  const images = (list: ImageAsset[]) => list.map(imageId);
  const { contact, fullName, scripture } = siteSettings;

  await payload.updateGlobal({
    slug: "site-settings",
    data: {
      fullName: { ...fullName },
      description: siteSettings.description,
      phone: contact.phone,
      email: contact.email,
      office: {
        name: contact.office.name,
        address: joinLines(contact.office.address),
        mapQuery: contact.office.mapQuery,
        placeId: contact.office.placeId,
      },
      giveHref: siteSettings.give.href,
      scripture: { ...scripture },
      footerLine: siteSettings.footerLine,
      socials: socialLinks.map(({ platform, handle, href }) => ({ platform, handle, url: href })),
      _status: published,
    },
    context,
    user,
  });

  const { hero, meet, mission, newsletter, social } = homeContent;
  await payload.updateGlobal({
    slug: "home",
    data: {
      hero: { label: hero.label, tagline: hero.tagline, portrait: imageId(hero.portrait) },
      meet: {
        sideLabel: meet.sideLabel,
        label: meet.label,
        heading: heading(meet.heading),
        paragraphs: joinParagraphs(meet.paragraphs),
        stats: meet.stats.map(({ value, suffix, label }) => ({ value, suffix, label })),
        portrait: imageId(meet.portrait),
      },
      teachings: {
        label: homeContent.teachings.label,
        heading: heading(homeContent.teachings.heading),
        intro: homeContent.teachings.intro,
        entries: teachings.map((teaching) =>
          teaching.kind === "book"
            ? { blockType: "book" as const, item: itemId(teaching.id) }
            : { blockType: "videoSeries" as const, title: teaching.title, blurb: teaching.blurb, image: imageId(teaching.image) },
        ),
      },
      mission: { words: joinLines(mission.words), quote: heading(mission.quote) },
      newsletter: { heading: newsletter.heading, text: newsletter.text },
      social: { label: social.label, heading: heading(social.heading), text: social.text, collage: images(social.collage) },
      _status: published,
    },
    context,
    user,
  });

  await payload.updateGlobal({
    slug: "word-for-today",
    data: {
      title: wordForToday.title,
      // Midday UTC is the same date in every time zone the site is read in.
      date: `${wordForToday.date}T12:00:00.000Z`,
      excerpt: wordForToday.excerpt,
      image: imageId(wordForToday.image),
      href: wordForToday.href,
      _status: published,
    },
    context,
    user,
  });

  const about = aboutContent;
  await payload.updateGlobal({
    slug: "about",
    data: {
      hero: { portrait: imageId(about.hero.portrait), collage: images(about.hero.collage), line: about.hero.line },
      story: {
        sideLabel: about.story.sideLabel,
        heading: heading(about.story.heading),
        paragraphs: joinParagraphs(about.story.paragraphs),
        portrait: imageId(about.story.portrait),
      },
      quote: heading(about.quote),
      journey: {
        label: about.journey.label,
        heading: heading(about.journey.heading),
        milestones: about.journey.milestones.map(({ year, title, description }) => ({ year, title, description })),
      },
      books: { label: about.books.label, heading: heading(about.books.heading) },
      closing: { heading: heading(about.closing.heading) },
      _status: published,
    },
    context,
    user,
  });

  const { channels, topics, visit, follow } = contactContent;
  await payload.updateGlobal({
    slug: "contact",
    data: {
      hero: { label: contactContent.hero.label, title: heading(contactContent.hero.title), intro: contactContent.hero.intro },
      defaults: { emailSubject: channels.email.subject, whatsappMessage: channels.whatsapp.message },
      topics: {
        label: topics.label,
        heading: heading(topics.heading),
        intro: topics.intro,
        items: topics.items.map((topic) => ({
          title: topic.title,
          blurb: topic.blurb,
          subject: topic.subject,
          message: topic.message,
          linkLabel: topic.link?.label ?? null,
          linkHref: topic.link?.href ?? null,
        })),
      },
      visit: { label: visit.label, heading: heading(visit.heading), intro: visit.intro },
      follow: { label: follow.label, heading: heading(follow.heading), intro: follow.intro },
      _status: published,
    },
    context,
    user,
  });

  const intro = pageIntros.events;
  await payload.updateGlobal({
    slug: "events-page",
    data: {
      title: heading(intro.title),
      intro: intro.intro,
      images: images(intro.images),
      comingSoon: intro.comingSoon,
      programmeComingSoon: eventsContent.programmePage.comingSoon,
      labels: eventsContent.labels,
      _status: published,
    },
    context,
    user,
  });

  const { sections, closing } = shopContent;
  await payload.updateGlobal({
    slug: "shop-page",
    data: {
      title: shopContent.title,
      description: shopContent.description,
      featured: { item: itemId(shopContent.featured.slug), label: shopContent.featured.label },
      books: { label: sections.books.label, heading: heading(sections.books.heading) },
      resources: { heading: heading(sections.resources.heading), courses: sections.resources.courses, series: sections.resources.series },
      closing: { heading: heading(closing.heading), text: closing.text, subject: closing.subject },
      notice: shopContent.notice,
      _status: published,
    },
    context,
    user,
  });

  await payload.updateGlobal({
    slug: "media-page",
    data: {
      title: mediaPage.title,
      description: mediaPage.description,
      fallbackHeading: heading(mediaPage.fallbackHeading),
      subscribe: { heading: heading(mediaPage.subscribe.heading), text: mediaPage.subscribe.text },
      _status: published,
    },
    context,
    user,
  });
}
