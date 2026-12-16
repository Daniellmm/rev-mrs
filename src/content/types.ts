export type ImageAsset = {
  src: string;
  alt: string;
  width?: number;
  height?: number;
  /** The editor's focus point, as percentages from the top left. */
  focal?: { x: number; y: number };
};
export type NavItem = { label: string; href: string };
/** A main-menu entry. `menu` turns it into a button that opens that mega menu. */
export type MainNavItem = NavItem & { menu?: "events" };

/** One run of heading text. `accent` parts render in Instrument Serif italic. */
export type HeadingPart = { text: string; accent?: boolean };
export type RichHeading = HeadingPart[];

export type SocialPlatform = "instagram" | "youtube" | "facebook" | "x" | "tiktok";
export type SocialLink = { platform: SocialPlatform; label: string; handle: string; href: string };

export type SiteSettings = {
  wordmark: { caps: string; accent: string };
  description: string;
  timeZone: string;
  nav: MainNavItem[];
  give: NavItem;
  /** Shown in full in the home hero; the wordmark stays the short logo. */
  fullName: { title: string; first: string; last: string };
  contact: { phone: string; email: string; office: Office };
  scripture: { text: string; reference: string };
  footerLine: string;
};

/** Where the ministry's office is. `mapQuery` and `placeId` are how Google Maps lists it. */
export type Office = { name: string; address: string[]; mapQuery: string; placeId: string };

export type Stat = { value: number; suffix: string; label: string };

export type TeachingKind = "video-series" | "book";
export type Teaching = { id: string; kind: TeachingKind; title: string; blurb: string; image: ImageAsset };

/** `startsAt` is an ISO 8601 date-time with an explicit offset. */
export type EventItem = {
  id: string;
  title: string;
  startsAt: string;
  location: string;
  image: ImageAsset;
  /** The slug of the programme this is a date of; its cards then link to that programme's page. */
  programme?: string;
  /** For gatherings over several days: when it ends, ISO 8601 with an offset. */
  endsAt?: string;
  venue?: string;
  description?: string;
  registration: Registration;
  /** The event's own website or registration page. */
  link?: { href: string; kind: EventLinkKind };
};

/** What an event's button says: Register, or Visit website. */
export type EventLinkKind = "register" | "website";

/** Whether people can register for an event date. Registration itself comes from the church's events API. */
export type Registration = "none" | "soon" | "open";

export type Faq = { question: string; answer: string };

/** A gathering that comes round again, such as Back to Bethel Retreat. Its page is /events/[slug]. */
export type EventProgramme = {
  /** URL segment. */
  slug: string;
  title: string;
  /** The title split into parts, with one accent part. */
  heading: RichHeading;
  /** What people call it for short: "BBR". */
  short?: string;
  blurb: string;
  image: ImageAsset;
  /** Paragraphs; empty when not filled in, and the section is then hidden. */
  about: string[];
  faqs: Faq[];
  gallery: ImageAsset[];
};

/** Headings and button words on the Events page and the programme pages, edited in the dashboard. */
export type EventsLabels = {
  nextUp: string;
  upcoming: string;
  gatherings: string;
  about: string;
  programmeDates: string;
  faqs: string;
  gallery: string;
  register: string;
  visitWebsite: string;
  registrationSoon: string;
  viewProgramme: string;
};

/** The words around the programmes: the Events mega menu and each programme's page. */
export type EventsContent = {
  menu: { upcoming: string; next: string; all: NavItem };
  programmePage: { comingSoon: string; cta: NavItem };
  labels: EventsLabels;
};

export type WordForToday = { title: string; date: string; excerpt: string; image: ImageAsset; href: string };
export type Milestone = { year: number; title: string; description: string };
export type Book = { id: string; title: string; year: number; blurb: string; image: ImageAsset };

export type HomeContent = {
  hero: { label: string; tagline: string; portrait: ImageAsset; primaryCta: NavItem; secondaryCta: NavItem };
  meet: {
    sideLabel: string;
    label: string;
    heading: RichHeading;
    paragraphs: string[];
    stats: Stat[];
    portrait: ImageAsset;
    cta: NavItem;
  };
  teachings: { label: string; heading: RichHeading; intro: string; ctas: NavItem[] };
  mission: { words: string[]; quote: RichHeading };
  newsletter: { heading: string; text: string };
  social: { label: string; heading: RichHeading; text: string; collage: ImageAsset[] };
};

export type AboutContent = {
  hero: { portrait: ImageAsset; collage: ImageAsset[]; line: string };
  story: { sideLabel: string; heading: RichHeading; paragraphs: string[]; portrait: ImageAsset };
  quote: RichHeading;
  journey: { label: string; heading: RichHeading; milestones: Milestone[] };
  books: { label: string; heading: RichHeading; items: Book[] };
  closing: { heading: RichHeading; cta: NavItem };
};

export type PlaceholderPage = "events";
export type PageIntro = { title: RichHeading; intro: string; images: ImageAsset[]; comingSoon: string };

export type VideoKind = "message" | "short";
export type Video = {
  /** YouTube video ID. */
  id: string;
  kind: VideoKind;
  /** Cleaned for display. */
  title: string;
  /** The title split into parts; the last word is the accent unless overridden. */
  heading: RichHeading;
  /** ISO 8601. */
  publishedAt: string;
  views: number;
  /** Designed thumbnail (messages) or portrait cover (Shorts). */
  thumbnail: string;
  /** Clean backdrop for the spotlight. */
  frame: ImageAsset;
  /** Where the spotlight preview starts, in seconds. */
  previewStart: number;
  /** Only when set in the content file. */
  summary?: string;
};

/** Optional edits for one video, keyed by its YouTube ID in `src/content/media.ts`. */
export type VideoOverride = Partial<{
  title: string;
  heading: RichHeading;
  summary: string;
  frame: 1 | 2 | 3 | ImageAsset;
  previewStart: number;
  hidden: boolean;
}>;

/** The five typographic cover designs for audio messages. */
export type CoverStyle = "ember" | "paper" | "graphite" | "flare" | "linen";

export type AudioMessage = {
  id: string;
  title: string;
  /** Drives the cover typography. */
  heading: RichHeading;
  /** ISO 8601. */
  recordedAt: string;
  /** Seconds, as shown on the card. */
  duration: number;
  src: string;
  cover: CoverStyle;
  /** Shows a "Placeholder" note on the card. */
  placeholder?: boolean;
};

export type MediaLibrary = { spotlight: Video[]; messages: Video[]; shorts: Video[]; audio: AudioMessage[] };

/** The Media page's editable words. Its interface words are `mediaContent` in `ui.ts`. */
export type MediaPageContent = {
  title: string;
  description: string;
  /** Shown when YouTube can't be reached. */
  fallbackHeading: RichHeading;
  subscribe: { heading: RichHeading; text: string };
};

/** Both prices of a shop format. */
export type Price = { ngn: number; usd: number };

/** One way to buy a format. WhatsApp and email links are built from the site's contact details. */
export type BuyOption =
  | { kind: "store"; label: string; detail?: string; href: string }
  | { kind: "whatsapp"; label: string; detail?: string }
  | { kind: "email"; label: string; detail?: string };

export type ItemFormat = {
  /** "paperback", "ebook", "audiobook", "course"… unique within its item. */
  id: string;
  label: string;
  price: Price;
  /** "Ships in 3–5 days" */
  note?: string;
  /** At least one. */
  buy: BuyOption[];
};

export type ShopItemKind = "book" | "course" | "series";

export type ShopItem = {
  /** URL segment. Books reuse the About and Home ids. */
  slug: string;
  kind: ShopItemKind;
  title: string;
  /** The title split into parts; accent parts drive the cover and headings. */
  heading: RichHeading;
  blurb: string;
  /** Books show it in their label; books are sorted newest first. */
  year: number;
  /** Courses and series (required for them): "8 weeks · Online". */
  meta?: string;
  /** Reuses the Media audio-cover palettes. */
  cover: CoverStyle;
  /** A real front cover. */
  image?: ImageAsset;
  /** At least one. */
  formats: ItemFormat[];
  description: string[];
  details: { label: string; value: string }[];
  /** Chapters, lessons or messages. */
  contents?: string[];
  excerpt?: RichHeading;
};

/** Words that change with the item's kind. */
export type ShopKindWords = {
  /** "Book": the start of its label, uppercased. */
  label: string;
  /** "book": "About the book", "From the book". */
  noun: string;
  /** "Chapters", "Lessons" or "Messages". */
  contents: string;
  /** "order" or "sign up for", in the order message. */
  verb: string;
};

export type ShopContent = {
  /** The visually hidden h1. */
  title: string;
  description: string;
  /** On covers and spines. */
  coverAuthor: string;
  featured: { slug: string; label: string };
  sections: {
    /** `label`, `courses` and `series` are both the jump-link pills and the group headings. */
    books: { label: string; heading: RichHeading; count: { one: string; other: string } };
    resources: { heading: RichHeading; courses: string; series: string };
  };
  kinds: Record<ShopItemKind, ShopKindWords>;
  ui: {
    buy: string;
    details: string;
    from: string;
    back: string;
    /** The format picker's hidden legend. */
    format: string;
    sheetTitle: string;
    close: string;
    /** "Order", the start of an order email's subject. */
    orderSubject: string;
    /** The jump links' nav label. */
    jumpNav: string;
    /** "About the", before the kind's noun: "About the book". */
    aboutLead: string;
    /** "From the", before the kind's noun: the excerpt's caption. */
    excerptLead: string;
    related: RichHeading;
  };
  closing: { heading: RichHeading; text: string; cta: string; subject: string };
  /** The sheet's placeholder note; "" hides it. */
  notice: string;
};

/** A reason to get in touch. Its Email and WhatsApp links open with `subject` and `message` filled in. */
export type ContactTopic = {
  id: string;
  title: string;
  blurb: string;
  /** The email's subject. */
  subject: string;
  /** The WhatsApp message, and the email's body. */
  message: string;
  /** A page on the site that may answer it first, such as the Shop for orders. */
  link?: NavItem;
};

/** The Contact page's words. The email address and phone number come from the site settings. */
export type ContactContent = {
  hero: { label: string; title: RichHeading; intro: string };
  channels: {
    /** The cards' hidden list label. */
    label: string;
    email: { label: string; action: string; subject: string };
    phone: { label: string; action: string };
    whatsapp: { label: string; action: string; message: string };
  };
  topics: {
    label: string;
    heading: RichHeading;
    intro: string;
    /** Each topic's link labels. */
    email: string;
    whatsapp: string;
    items: ContactTopic[];
  };
  visit: {
    label: string;
    heading: RichHeading;
    intro: string;
    directions: string;
    /** The map's title, for screen readers. */
    map: string;
  };
  follow: { label: string; heading: RichHeading; intro: string };
};
