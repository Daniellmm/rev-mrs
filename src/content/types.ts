export type ImageAsset = { src: string; alt: string };
export type NavItem = { label: string; href: string };

/** One run of heading text. `accent` parts render in Instrument Serif italic. */
export type HeadingPart = { text: string; accent?: boolean };
export type RichHeading = HeadingPart[];

export type SocialPlatform = "instagram" | "youtube" | "facebook" | "x" | "tiktok";
export type SocialLink = { platform: SocialPlatform; label: string; handle: string; href: string };

export type SiteSettings = {
  wordmark: { caps: string; accent: string };
  description: string;
  timeZone: string;
  nav: NavItem[];
  give: NavItem;
  /** Shown in full in the home hero; the wordmark stays the short logo. */
  fullName: { title: string; first: string; last: string };
  contact: { phone: string; email: string };
  scripture: { text: string; reference: string };
  footerLine: string;
};

export type Stat = { value: number; suffix: string; label: string };

export type TeachingKind = "video-series" | "book";
export type Teaching = { id: string; kind: TeachingKind; title: string; blurb: string; image: ImageAsset };

/** `startsAt` is an ISO 8601 date-time with an explicit offset. */
export type EventItem = { id: string; title: string; startsAt: string; location: string; image: ImageAsset };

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

export type PlaceholderPage = "media" | "shop" | "events";
export type PageIntro = { title: RichHeading; intro: string; images: ImageAsset[]; comingSoon: string };
