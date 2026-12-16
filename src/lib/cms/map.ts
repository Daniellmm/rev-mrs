/**
 * Turns Payload documents back into the site's types. The dashboard stores headings, paragraphs
 * and lists as plain text; the interface words in `ui.ts` are put back around them here.
 */
import type * as P from "@/payload-types";
import type {
  AboutContent,
  AudioMessage,
  BuyOption,
  ContactContent,
  EventItem,
  EventProgramme,
  EventsContent,
  HomeContent,
  ImageAsset,
  ItemFormat,
  MediaPageContent,
  PageIntro,
  ShopContent,
  ShopItem,
  SiteSettings,
  SocialLink,
  Teaching,
  VideoOverride,
  WordForToday,
} from "@/content/types";
import { aboutUi, contactUi, eventsUi, homeUi, shopUi, siteUi, socialLabels } from "@/content/ui";
import { dateOnly, headingText, parseAccentHeading, splitLines, splitParagraphs, slugify } from "./text";

type Status = { _status?: string | null };

/** True only for a populated document that is published, or any populated document in Draft Mode. */
export function isVisible<T extends Status>(doc: T | number | string | null | undefined, draft: boolean): doc is T {
  return typeof doc === "object" && doc !== null && (draft || doc._status === "published");
}

/**
 * Maps a list of documents. "Save draft" skips required fields, so while previewing drafts a
 * half-filled document is left out instead of breaking every page that lists it. Outside Draft
 * Mode only published documents are read, and a failure there is a real fault, so it still throws.
 */
export function mapShowable<D, T>(docs: readonly D[], map: (doc: D) => T, draft: boolean): T[] {
  if (!draft) return docs.map((doc) => map(doc));
  return docs.flatMap((doc) => {
    try {
      return [map(doc)];
    } catch {
      return [];
    }
  });
}

export function toImage(doc: P.Image | number | null | undefined, where: string): ImageAsset {
  if (typeof doc !== "object" || doc === null || !doc.url) throw new Error(`Missing image at ${where}`);
  return {
    src: doc.url,
    alt: doc.alt,
    ...(doc.width ? { width: doc.width } : {}),
    ...(doc.height ? { height: doc.height } : {}),
    ...(typeof doc.focalX === "number" && typeof doc.focalY === "number" ? { focal: { x: doc.focalX, y: doc.focalY } } : {}),
  };
}

function toImages(docs: (P.Image | number)[] | null | undefined, where: string): ImageAsset[] {
  return (docs ?? []).map((doc, i) => toImage(doc, `${where}[${i}]`));
}

/** Title and slug are filled by a hook on save; these cover a document saved before it ran. */
const titleOf = (doc: { title?: string | null; heading: string }) => doc.title || headingText(doc.heading).trim();
const slugOf = (doc: { slug?: string | null }) => doc.slug ?? "";

export function toSiteSettings(doc: P.SiteSetting): SiteSettings {
  return {
    wordmark: siteUi.wordmark,
    fullName: { title: doc.fullName.title, first: doc.fullName.first, last: doc.fullName.last },
    description: doc.description,
    timeZone: siteUi.timeZone,
    nav: siteUi.nav,
    give: { label: siteUi.giveLabel, href: doc.giveHref },
    contact: {
      phone: doc.phone,
      email: doc.email,
      office: {
        name: doc.office.name,
        address: splitLines(doc.office.address ?? ""),
        mapQuery: doc.office.mapQuery,
        placeId: doc.office.placeId,
      },
    },
    scripture: { text: doc.scripture.text, reference: doc.scripture.reference },
    footerLine: doc.footerLine,
  };
}

export function toSocialLinks(doc: P.SiteSetting): SocialLink[] {
  return (doc.socials ?? []).map((social) => ({
    platform: social.platform,
    label: socialLabels[social.platform],
    handle: social.handle,
    href: social.url,
  }));
}

export function toHome(doc: P.Home): HomeContent {
  return {
    hero: {
      label: doc.hero.label,
      tagline: doc.hero.tagline,
      portrait: toImage(doc.hero.portrait, "home.hero.portrait"),
      primaryCta: homeUi.primaryCta,
      secondaryCta: homeUi.secondaryCta,
    },
    meet: {
      sideLabel: doc.meet.sideLabel,
      label: doc.meet.label,
      heading: parseAccentHeading(doc.meet.heading),
      paragraphs: splitParagraphs(doc.meet.paragraphs),
      stats: (doc.meet.stats ?? []).map((stat) => ({ value: stat.value, suffix: stat.suffix ?? "", label: stat.label })),
      portrait: toImage(doc.meet.portrait, "home.meet.portrait"),
      cta: homeUi.meetCta,
    },
    teachings: {
      label: doc.teachings.label,
      heading: parseAccentHeading(doc.teachings.heading),
      intro: doc.teachings.intro,
      ctas: homeUi.teachingsCtas,
    },
    mission: { words: splitLines(doc.mission.words ?? ""), quote: parseAccentHeading(doc.mission.quote) },
    newsletter: { heading: doc.newsletter.heading, text: doc.newsletter.text },
    social: {
      label: doc.social.label,
      heading: parseAccentHeading(doc.social.heading),
      text: doc.social.text,
      collage: toImages(doc.social.collage, "home.social.collage"),
    },
  };
}

/** Home's teaching cards, in the editor's order. A book that is deleted or not published is left out. */
export function toTeachings(doc: P.Home, draft: boolean): Teaching[] {
  return (doc.teachings.entries ?? []).flatMap((entry, i): Teaching[] => {
    const where = `home.teachings.entries[${i}]`;
    if (entry.blockType === "videoSeries") {
      return [{ id: slugify(entry.title), kind: "video-series", title: entry.title, blurb: entry.blurb, image: toImage(entry.image, `${where}.image`) }];
    }
    const book = entry.item;
    if (!isVisible(book, draft)) return [];
    return [{ id: slugOf(book), kind: "book", title: titleOf(book), blurb: book.blurb, image: toImage(book.mockup, `${where}.item.mockup`) }];
  });
}

export function toWordForToday(doc: P.WordForToday): WordForToday {
  return {
    title: doc.title,
    date: dateOnly(doc.date, siteUi.timeZone),
    excerpt: doc.excerpt,
    image: toImage(doc.image, "word-for-today.image"),
    href: doc.href,
  };
}

const byYear = (a: { year: number }, b: { year: number }) => a.year - b.year;

/** `books` are the published books in the shop (or, in Draft Mode, all of them). */
export function toAbout(doc: P.About, books: P.ShopItem[], draft: boolean): AboutContent {
  return {
    hero: {
      portrait: toImage(doc.hero.portrait, "about.hero.portrait"),
      collage: toImages(doc.hero.collage, "about.hero.collage"),
      line: doc.hero.line,
    },
    story: {
      sideLabel: doc.story.sideLabel,
      heading: parseAccentHeading(doc.story.heading),
      paragraphs: splitParagraphs(doc.story.paragraphs),
      portrait: toImage(doc.story.portrait, "about.story.portrait"),
    },
    quote: parseAccentHeading(doc.quote),
    journey: {
      label: doc.journey.label,
      heading: parseAccentHeading(doc.journey.heading),
      milestones: (doc.journey.milestones ?? [])
        .map((m) => ({ year: m.year, title: m.title, description: m.description }))
        .sort(byYear),
    },
    books: {
      label: doc.books.label,
      heading: parseAccentHeading(doc.books.heading),
      items: mapShowable(
        [...books].sort(byYear),
        (book) => ({
          id: slugOf(book),
          title: titleOf(book),
          year: book.year,
          blurb: book.blurb,
          image: toImage(book.mockup, `shop-items/${slugOf(book)}.mockup`),
        }),
        draft,
      ),
    },
    closing: { heading: parseAccentHeading(doc.closing.heading), cta: aboutUi.closingCta },
  };
}

export function toContact(doc: P.Contact): ContactContent {
  return {
    hero: { label: doc.hero.label, title: parseAccentHeading(doc.hero.title), intro: doc.hero.intro },
    channels: {
      label: contactUi.channels.label,
      email: { ...contactUi.channels.email, subject: doc.defaults.emailSubject },
      phone: contactUi.channels.phone,
      whatsapp: { ...contactUi.channels.whatsapp, message: doc.defaults.whatsappMessage },
    },
    topics: {
      label: doc.topics.label,
      heading: parseAccentHeading(doc.topics.heading),
      intro: doc.topics.intro,
      email: contactUi.topicLinks.email,
      whatsapp: contactUi.topicLinks.whatsapp,
      items: (doc.topics.items ?? []).map((topic) => ({
        id: slugify(topic.title),
        title: topic.title,
        blurb: topic.blurb,
        subject: topic.subject,
        message: topic.message,
        ...(topic.linkLabel && topic.linkHref ? { link: { label: topic.linkLabel, href: topic.linkHref } } : {}),
      })),
    },
    visit: {
      label: doc.visit.label,
      heading: parseAccentHeading(doc.visit.heading),
      intro: doc.visit.intro,
      directions: contactUi.visit.directions,
      map: contactUi.visit.map,
    },
    follow: { label: doc.follow.label, heading: parseAccentHeading(doc.follow.heading), intro: doc.follow.intro },
  };
}

export function toEventsContent(doc: P.EventsPage): EventsContent {
  const { labels } = doc;
  return {
    menu: eventsUi.menu,
    programmePage: { comingSoon: doc.programmeComingSoon, cta: eventsUi.programmeCta },
    labels: {
      nextUp: labels.nextUp,
      upcoming: labels.upcoming,
      gatherings: labels.gatherings,
      about: labels.about,
      programmeDates: labels.programmeDates,
      faqs: labels.faqs,
      gallery: labels.gallery,
      register: labels.register,
      visitWebsite: labels.visitWebsite,
      registrationSoon: labels.registrationSoon,
      viewProgramme: labels.viewProgramme,
    },
  };
}

export function toPageIntro(doc: P.EventsPage): PageIntro {
  return {
    title: parseAccentHeading(doc.title),
    intro: doc.intro,
    images: toImages(doc.images, "events-page.images"),
    comingSoon: doc.comingSoon,
  };
}

export function toEventProgramme(doc: P.EventProgramme): EventProgramme {
  return {
    slug: slugOf(doc),
    title: titleOf(doc),
    heading: parseAccentHeading(doc.heading),
    ...(doc.short ? { short: doc.short } : {}),
    blurb: doc.blurb,
    image: toImage(doc.image, `event-programmes/${slugOf(doc)}.image`),
    about: splitParagraphs(doc.about ?? ""),
    faqs: (doc.faqs ?? []).map(({ question, answer }) => ({ question, answer })),
    gallery: toImages(doc.gallery, `event-programmes/${slugOf(doc)}.gallery`),
  };
}

/** An event links to its programme only while that programme is visible; otherwise to /events. */
export function toEventItem(doc: P.EventDate, draft: boolean): EventItem {
  const programme = doc.programme;
  return {
    id: String(doc.id),
    title: doc.title,
    startsAt: doc.startsAt,
    location: doc.location,
    image: toImage(doc.image, `event-dates/${doc.id}.image`),
    ...(isVisible(programme, draft) ? { programme: slugOf(programme) } : {}),
    ...(doc.endsAt ? { endsAt: doc.endsAt } : {}),
    ...(doc.venue ? { venue: doc.venue } : {}),
    ...(doc.description ? { description: doc.description } : {}),
    registration: doc.registration ?? "none",
    ...(doc.link ? { link: { href: doc.link, kind: doc.linkKind ?? "register" } } : {}),
  };
}

/** A featured item that is gone or not published gives `""`, and the page falls back to its first book. */
export function toShopContent(doc: P.ShopPage, draft: boolean): ShopContent {
  const featured = doc.featured.item;
  return {
    title: doc.title,
    description: doc.description,
    coverAuthor: shopUi.coverAuthor,
    featured: { slug: isVisible(featured, draft) ? slugOf(featured) : "", label: doc.featured.label },
    sections: {
      books: { label: doc.books.label, heading: parseAccentHeading(doc.books.heading), count: shopUi.count },
      resources: { heading: parseAccentHeading(doc.resources.heading), courses: doc.resources.courses, series: doc.resources.series },
    },
    kinds: shopUi.kinds,
    ui: shopUi.ui,
    closing: {
      heading: parseAccentHeading(doc.closing.heading),
      text: doc.closing.text,
      cta: shopUi.closingCta,
      subject: doc.closing.subject,
    },
    notice: doc.notice ?? "",
  };
}

type BuyBlock = NonNullable<NonNullable<P.ShopItem["formats"]>[number]["buy"]>[number];

function toBuyOption(block: BuyBlock): BuyOption {
  const detail = block.detail ? { detail: block.detail } : {};
  if (block.blockType === "store") return { kind: "store", label: block.label, ...detail, href: block.href };
  return { kind: block.blockType, label: block.label, ...detail };
}

export function toShopItem(doc: P.ShopItem): ShopItem {
  // The item page's buy panel needs a format and the drawn cover a style; a published item always
  // has both, so only an unfinished draft gets here without, and Draft Mode treats it like a
  // missing image: the lists leave it out and its own page says what to fill in.
  if (!doc.formats?.length) throw new Error(`Missing format at shop-items/${slugOf(doc)}.formats`);
  if (!doc.cover) throw new Error(`Missing cover at shop-items/${slugOf(doc)}.cover`);
  const formats: ItemFormat[] = doc.formats.map((format) => ({
    id: slugify(format.label),
    label: format.label,
    price: { ngn: format.priceNgn, usd: format.priceUsd },
    ...(format.note ? { note: format.note } : {}),
    buy: (format.buy ?? []).map(toBuyOption),
  }));
  const contents = splitLines(doc.contents ?? "");
  return {
    slug: slugOf(doc),
    kind: doc.kind,
    title: titleOf(doc),
    heading: parseAccentHeading(doc.heading),
    blurb: doc.blurb,
    year: doc.year,
    ...(doc.meta ? { meta: doc.meta } : {}),
    cover: doc.cover,
    ...(doc.image ? { image: toImage(doc.image, `shop-items/${slugOf(doc)}.image`) } : {}),
    formats,
    description: splitParagraphs(doc.description),
    details: (doc.details ?? []).map((detail) => ({ label: detail.label, value: detail.value })),
    ...(contents.length > 0 ? { contents } : {}),
    ...(doc.excerpt?.trim() ? { excerpt: parseAccentHeading(doc.excerpt) } : {}),
  };
}

export function toMediaPage(doc: P.MediaPage): MediaPageContent {
  return {
    title: doc.title,
    description: doc.description,
    fallbackHeading: parseAccentHeading(doc.fallbackHeading),
    subscribe: { heading: parseAccentHeading(doc.subscribe.heading), text: doc.subscribe.text },
  };
}

const STILLS = { "still-1": 1, "still-2": 2, "still-3": 3 } as const;

function toVideoOverride(doc: P.VideoEdit): VideoOverride {
  const frame =
    doc.frame === "custom"
      ? toImage(doc.customImage, `video-edits/${doc.youtubeId}.customImage`)
      : doc.frame
        ? STILLS[doc.frame]
        : undefined;
  return {
    ...(doc.title ? { title: doc.title } : {}),
    ...(doc.heading ? { heading: parseAccentHeading(doc.heading) } : {}),
    ...(doc.summary ? { summary: doc.summary } : {}),
    ...(frame !== undefined ? { frame } : {}),
    ...(typeof doc.previewStart === "number" ? { previewStart: doc.previewStart } : {}),
    ...(doc.hidden ? { hidden: true } : {}),
  };
}

/** Keyed by YouTube ID. Only what the editor set is included. */
export function toVideoOverrides(docs: P.VideoEdit[], draft: boolean): Record<string, VideoOverride> {
  return Object.fromEntries(mapShowable(docs, (doc) => [doc.youtubeId, toVideoOverride(doc)] as const, draft));
}

export function toAudioMessage(doc: P.AudioMessage): AudioMessage {
  return {
    id: String(doc.id),
    title: doc.title,
    heading: parseAccentHeading(doc.heading),
    recordedAt: doc.recordedAt,
    duration: doc.duration ?? 0,
    src: doc.url ?? "",
    cover: doc.cover,
    ...(doc.placeholder ? { placeholder: true } : {}),
  };
}
