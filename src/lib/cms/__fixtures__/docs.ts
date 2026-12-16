/** Small Payload documents, shaped as the Local API returns them at depth 2. */
import type * as P from "@/payload-types";

const stamp = { createdAt: "2026-01-01T00:00:00.000Z", updatedAt: "2026-01-01T00:00:00.000Z" };

type HomeEntry = NonNullable<P.Home["teachings"]["entries"]>[number];

export function img(id: number, filename: string, extra: Partial<P.Image> = {}): P.Image {
  return { id, alt: `alt ${filename}`, url: `/api/images/file/${filename}`, filename, width: 800, height: 1000, ...stamp, ...extra };
}

/** A published book with every field filled. */
export function shopItem(slug: string, extra: Partial<P.ShopItem> = {}): P.ShopItem {
  return {
    id: 1,
    kind: "book",
    slug,
    heading: `The *${slug}*`,
    title: `The ${slug}`,
    blurb: `About ${slug}.`,
    year: 2020,
    cover: "paper",
    image: img(2, `${slug}.jpg`),
    mockup: img(3, `${slug}.png`),
    formats: [
      {
        label: "Paperback",
        priceNgn: 6000,
        priceUsd: 11.99,
        note: "Ships in 3–5 days",
        buy: [
          { blockType: "whatsapp", label: "Order on WhatsApp", detail: "Chat with the ministry to order" },
          { blockType: "email", label: "Order by email", detail: null },
          { blockType: "store", label: "Buy on Amazon", href: "#" },
        ],
      },
    ],
    description: "First paragraph.\n\nSecond paragraph.",
    details: [{ label: "Pages", value: "144" }],
    _status: "published",
    ...stamp,
    ...extra,
  };
}

export const solitude: P.ShopItem = shopItem("solitude", {
  id: 3,
  heading: "*Solitude*",
  title: "Solitude",
  blurb: "Alone with God, in the quiet place.",
  year: 2016,
  cover: "graphite",
});

export function draftOnly<T extends { _status?: "draft" | "published" | null }>(doc: T): T {
  return { ...doc, _status: "draft" };
}

/** A Home book entry. `null` stands for an item that has been deleted. */
export function book(item: P.ShopItem | null): HomeEntry {
  return { blockType: "book", item: item as P.ShopItem };
}

export function series(title: string): HomeEntry {
  return { blockType: "videoSeries", title, blurb: `About ${title}`, image: img(20, "series.jpg") };
}

export const home: P.Home = {
  id: 1,
  hero: { label: "WELCOME", tagline: "Teaching the Word.", portrait: img(4, "hero.png") },
  meet: {
    sideLabel: "OUR PASTOR",
    label: "MEET THE PASTOR",
    heading: "A voice of *grace*",
    paragraphs: "One.\n\nTwo.",
    stats: [
      { value: 30, suffix: "+", label: "Years" },
      { value: 1994, suffix: null, label: "Ordained" },
    ],
    portrait: img(5, "seven.jpg"),
  },
  teachings: { label: "DISCOVER", heading: "A treasury of the *Word*", intro: "Messages and books.", entries: [] },
  mission: { words: "Faith\nHope", quote: "Raising a *faithful* generation." },
  newsletter: { heading: "Stay connected", text: "Fresh teachings." },
  social: { label: "ON SOCIAL MEDIA", heading: "Follow the *ministry*", text: "Daily encouragement.", collage: [img(6, "c1.jpg"), img(7, "c2.jpg")] },
  _status: "published",
};

export function homeWith(entries: HomeEntry[]): P.Home {
  return { ...home, teachings: { ...home.teachings, entries } };
}

export const about: P.About = {
  id: 1,
  hero: { portrait: img(8, "six.jpg"), collage: [img(6, "c1.jpg")], line: "A life poured out." },
  story: { sideLabel: "OUR PASTOR", heading: "A story of *faithfulness*", paragraphs: "One.\n\nTwo.", portrait: img(5, "seven.jpg") },
  quote: "Keep the Word in the *storm*.",
  journey: {
    label: "MINISTRY JOURNEY",
    heading: "Steps of *obedience*",
    milestones: [
      { year: 2016, title: "Conference", description: "Launched." },
      { year: 1988, title: "Called", description: "Began." },
    ],
  },
  books: { label: "BOOKS", heading: "Words that *remain*" },
  closing: { heading: "See where Rev. *Stella* is next" },
  _status: "published",
};

export const contact: P.Contact = {
  id: 1,
  hero: { label: "Contact", title: "Get in *touch*", intro: "Write to us." },
  defaults: { emailSubject: "Hello from the website", whatsappMessage: "Hello." },
  topics: {
    label: "What it's about",
    heading: "How can we *help*?",
    intro: "Choose a topic.",
    items: [
      { title: "Invite Rev. Stella", blurb: "To minister.", subject: "Invitation", message: "Hello, an invitation." },
      { title: "Books and bulk orders", blurb: "Orders.", subject: "Order", message: "Hello, an order.", linkLabel: "Visit the shop", linkHref: "/shop" },
      { title: "Anything else", blurb: "Anything.", subject: "Hello", message: "Hello.", linkLabel: "Visit the shop", linkHref: null },
    ],
  },
  visit: { label: "Visit", heading: "Visit the *office*", intro: "In Ibadan." },
  follow: { label: "Follow", heading: "Stay *connected*", intro: "On every platform." },
  _status: "published",
};

export const siteSettings: P.SiteSetting = {
  id: 1,
  fullName: { title: "Rev.", first: "Stellamaris", last: "Ajetomobi" },
  description: "The ministry of Rev. Stella.",
  phone: "+234 701 325 7472",
  email: "hello@example.com",
  office: { name: "HQ", address: "144 Oyo Road\nOjoo, Ibadan", mapQuery: "HQ, Ibadan", placeId: "ChIJ123" },
  giveHref: "#",
  scripture: { text: "Arise, shine.", reference: "Isaiah 60:1" },
  footerLine: "Stay inspired.",
  socials: [
    { platform: "youtube", handle: "@stellaajetomobi", url: "https://www.youtube.com/@stellaajetomobi" },
    { platform: "x", handle: "@stellaajetomobi", url: "https://x.com/stellaajetomobi" },
  ],
  _status: "published",
};

export const wordForToday: P.WordForToday = {
  id: 1,
  title: "Grace for the next step",
  // 23:30 UTC is already the next day in Lagos.
  date: "2026-12-07T23:30:00.000Z",
  excerpt: "Walk in it today.",
  image: img(9, "word.jpg"),
  href: "/media",
  _status: "published",
};

export const eventsPage: P.EventsPage = {
  id: 1,
  title: "Upcoming *gatherings*",
  intro: "Conferences and retreats.",
  images: [img(10, "events-hero.jpg")],
  comingSoon: "The calendar is coming soon.",
  programmeComingSoon: "Dates are coming soon.",
  labels: {
    nextUp: "Next up",
    upcoming: "Upcoming",
    gatherings: "Our gatherings",
    about: "About",
    programmeDates: "Dates",
    faqs: "Good to know",
    gallery: "Gallery",
    register: "Register",
    visitWebsite: "Visit website",
    registrationSoon: "Registration opens soon",
    viewProgramme: "About this gathering",
  },
  _status: "published",
};

export const programme: P.EventProgramme = {
  id: 1,
  slug: "back-to-bethel-retreat",
  heading: "Back to *Bethel* Retreat",
  title: "Back to Bethel Retreat",
  short: "BBR",
  blurb: "A retreat.",
  image: img(10, "events-hero.jpg"),
  _status: "published",
  ...stamp,
};

export function eventWith(linked: P.EventProgramme | null): P.EventDate {
  return {
    id: 12,
    title: "Back to Bethel Retreat",
    startsAt: "2027-03-13T09:00:00.000Z",
    startsAt_tz: "Africa/Lagos",
    location: "Lagos, Nigeria",
    image: img(11, "event-01.jpg"),
    programme: linked,
    registration: "none",
    _status: "published",
    ...stamp,
  };
}

export const shopPage: P.ShopPage = {
  id: 1,
  title: "Books and resources",
  description: "Books, courses and series.",
  featured: { item: solitude, label: "New release" },
  books: { label: "Books", heading: "The *Library*" },
  resources: { heading: "Grow in the *Word*", courses: "Courses", series: "Teaching series" },
  closing: { heading: "Ordering for a *group*?", text: "Write to us.", subject: "Bulk order" },
  notice: null,
  _status: "published",
};

/** `null` stands for an item that has been deleted. */
export function shopPageWith(item: P.ShopItem | null): P.ShopPage {
  return { ...shopPage, featured: { ...shopPage.featured, item: item as P.ShopItem } };
}

export const mediaPage: P.MediaPage = {
  id: 1,
  title: "Messages and media",
  description: "Watch and listen.",
  fallbackHeading: "Watch Rev. Stella on *YouTube*",
  subscribe: { heading: "Never miss a *message*", text: "Subscribe." },
  _status: "published",
};

export function edit(fields: Partial<P.VideoEdit> & { youtubeId: string }): P.VideoEdit {
  return { id: 1, _status: "published", ...stamp, ...fields };
}

export function audio(fields: Partial<P.AudioMessage>): P.AudioMessage {
  return {
    id: 1,
    title: "Walking in divine purpose",
    heading: "Walking in *divine purpose*",
    recordedAt: "2026-10-12T09:00:00.000Z",
    recordedAt_tz: "Africa/Lagos",
    cover: "ember",
    duration: 2520,
    url: "/api/audio-messages/file/a.m4a",
    filename: "a.m4a",
    _status: "published",
    ...stamp,
    ...fields,
  };
}
