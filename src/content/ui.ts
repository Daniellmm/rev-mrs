/**
 * The interface words: menus, buttons, link labels and screen-reader text. They belong to
 * the site's design rather than its content, so the dashboard doesn't edit them. The seed
 * data and the mapping layer put them back around the content the dashboard does edit.
 */
import type { EventsContent, MainNavItem, NavItem, ShopContent, SiteSettings, SocialPlatform } from "./types";

export const siteUi: { wordmark: SiteSettings["wordmark"]; timeZone: string; nav: MainNavItem[]; giveLabel: string } = {
  wordmark: { caps: "REV.", accent: "Stella" },
  timeZone: "Africa/Lagos",
  nav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Media", href: "/media" },
    { label: "Shop", href: "/shop" },
    { label: "Events", href: "/events", menu: "events" },
    { label: "Contact", href: "/contact" },
  ],
  giveLabel: "Give",
};

/** The banner an editor sees while previewing drafts (spec §3.4). */
export const previewUi = { label: "Previewing drafts", exit: "Exit" };

/** When a page can't be shown: in the dashboard's Live Preview, and for visitors (live preview spec §3.2). */
export const pageErrorUi = {
  dashboard: "This page will appear here once every field marked * is filled in.",
  heading: "Something went wrong",
  text: "This page didn't load. Please try again.",
  retry: "Try again",
};

export const socialLabels: Record<SocialPlatform, string> = {
  instagram: "Instagram",
  youtube: "YouTube",
  facebook: "Facebook",
  x: "X",
  tiktok: "TikTok",
};

export const homeUi: { primaryCta: NavItem; secondaryCta: NavItem; meetCta: NavItem; teachingsCtas: NavItem[] } = {
  primaryCta: { label: "Watch messages", href: "/media" },
  secondaryCta: { label: "About Rev. Stella", href: "/about" },
  meetCta: { label: "Learn more about Rev. Stella", href: "/about" },
  teachingsCtas: [
    { label: "Explore messages", href: "/media" },
    { label: "Browse the shop", href: "/shop" },
  ],
};

export const aboutUi: { closingCta: NavItem } = {
  closingCta: { label: "Upcoming events", href: "/events" },
};

export const eventsUi: { menu: EventsContent["menu"]; programmeCta: NavItem; registerNote: string; registerClose: string } = {
  menu: {
    gatherings: "Our gatherings",
    next: "Next up",
    all: { label: "See all events", href: "/events" },
  },
  programmeCta: { label: "All events", href: "/events" },
  registerNote: "Registration for this gathering will open here shortly. Please check back soon.",
  registerClose: "Close",
};

export const shopUi: {
  coverAuthor: string;
  kinds: ShopContent["kinds"];
  ui: ShopContent["ui"];
  count: { one: string; other: string };
  closingCta: string;
} = {
  coverAuthor: "Rev. Stella",
  kinds: {
    book: { label: "Book", noun: "book", contents: "Chapters", verb: "order" },
    course: { label: "Course", noun: "course", contents: "Lessons", verb: "sign up for" },
    series: { label: "Series", noun: "series", contents: "Messages", verb: "order" },
  },
  ui: {
    buy: "Buy",
    details: "Details",
    from: "from",
    back: "All books & resources",
    format: "Format",
    sheetTitle: "Where to buy",
    close: "Close",
    orderSubject: "Order",
    jumpNav: "Shop sections",
    aboutLead: "About the",
    excerptLead: "From the",
    related: [{ text: "More from Rev. " }, { text: "Stella", accent: true }],
  },
  count: { one: "title", other: "titles" },
  closingCta: "Email the ministry",
};

export const contactUi: {
  channels: {
    label: string;
    email: { label: string; action: string };
    phone: { label: string; action: string };
    whatsapp: { label: string; action: string };
  };
  topicLinks: { email: string; whatsapp: string };
  visit: { directions: string; map: string };
} = {
  channels: {
    label: "Ways to reach the ministry",
    email: { label: "Email", action: "Write to us" },
    phone: { label: "Call", action: "Call the ministry" },
    whatsapp: { label: "WhatsApp", action: "Start a chat" },
  },
  topicLinks: { email: "Email", whatsapp: "WhatsApp" },
  visit: { directions: "Get directions", map: "Map showing the office" },
};

/** Rev. Stella's YouTube channel (@stellaajetomobi). These details are real. */
export const CHANNEL_ID = "UCIhgk8t2GEJO2vhFm7uYt9g";

const CHANNEL = "https://www.youtube.com/@stellaajetomobi";

export const channelLinks = {
  channel: CHANNEL,
  videos: `${CHANNEL}/videos`,
  shorts: `${CHANNEL}/shorts`,
  subscribe: `${CHANNEL}?sub_confirmation=1`,
};

export const mediaContent = {
  labels: { latest: "LATEST MESSAGE", message: "MESSAGE" },
  rails: { continue: "Continue listening", messages: "Messages", shorts: "Shorts", listen: "Listen" },
  seeAll: "See all on YouTube",
  watch: "Watch on YouTube",
  fallback: { cta: "Open the channel" },
  subscribe: { cta: "Subscribe on YouTube" },
  audioError: "This message couldn't be played",
  artist: "Rev. Stella Ajetomobi",
};
