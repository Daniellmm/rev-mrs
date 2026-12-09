// PLACEHOLDER CONTENT: replace with the client's real details
import type { AboutContent } from "./types";
import { collage } from "./collage";

export const aboutContent: AboutContent = {
  hero: {
    portrait: { src: "/images/rev/six.jpg", alt: "Rev. Stella smiling in a white shirt and long silver necklaces against a gold backdrop" },
    collage,
    line: "A life poured out for the Word, the family and the nations.",
  },
  story: {
    sideLabel: "OUR PASTOR",
    heading: [{ text: "A story of " }, { text: "faithfulness", accent: true }],
    paragraphs: [
      "Rev. Stella came to faith as a young woman and answered the call to ministry soon after, serving first as a Sunday school teacher and prayer leader in a small local church.",
      "Over the years that quiet obedience grew into a teaching ministry that now reaches homes, churches and conferences across many nations, always anchored in the simple conviction that the Word of God still changes lives.",
      "Known for warmth as much as for depth, Rev. Stella has spent decades mentoring women, strengthening families and raising young leaders who carry the same fire.",
      "Today the ministry continues through teaching series, books, conferences and a growing family of believers who gather, online and in person, to grow in grace together.",
    ],
    portrait: { src: "/images/rev/seven.jpg", alt: "Rev. Stella smiling in a white gown with gold embellishments and a pearl necklace" },
  },
  quote: [
    { text: "The Word you keep in the quiet will keep you in the " },
    { text: "storm", accent: true },
    { text: "." },
  ], 
  journey: {
    label: "MINISTRY JOURNEY",
    heading: [{ text: "Steps of " }, { text: "obedience", accent: true }],
    milestones: [
      { year: 1988, title: "Called to ministry", description: "Began serving as a Sunday school teacher and prayer leader." },
      { year: 1994, title: "Ordained", description: "Ordained into pastoral ministry after years of faithful service." },
      { year: 2002, title: "Women of Purpose", description: "Founded a fellowship for women to grow in prayer and the Word." },
      { year: 2010, title: "First book published", description: "Released the first of many books on prayer and Christian living." },
      { year: 2016, title: "Arise & Shine Conference", description: "Launched an annual gathering that now draws believers from many nations." },
      { year: 2024, title: "Teaching online", description: "Took the teaching ministry online, reaching homes around the world." },
    ],
  },
  books: {
    label: "BOOKS & MINISTRIES",
    heading: [{ text: "Words that " }, { text: "remain", accent: true }],
    items: [
      { id: "the-praying-woman", title: "The Praying Woman", year: 2010, blurb: "Building an unshakeable life of prayer.", image: { src: "/images/placeholders/book-01.jpg", alt: "An open Bible resting outdoors" } },
      { id: "wells-of-wisdom", title: "Wells of Wisdom", year: 2014, blurb: "Daily insight from Proverbs for family and work.", image: { src: "/images/placeholders/book-02.jpg", alt: "An open book on a wooden surface" } },
      { id: "a-house-built-on-the-word", title: "A House Built on the Word", year: 2018, blurb: "Raising a home that honours God.", image: { src: "/images/placeholders/book-03.jpg", alt: "A hand turning the page of a Bible" } },
      { id: "grace-for-the-waiting", title: "Grace for the Waiting", year: 2021, blurb: "Hope and strength for seasons of delay.", image: { src: "/images/placeholders/book-04.jpg", alt: "A pocket Bible lying open" } },
      { id: "arise-and-shine", title: "Arise & Shine", year: 2024, blurb: "A call to walk boldly in your God-given purpose.", image: { src: "/images/placeholders/book-05.jpg", alt: "Sunlight falling across an open Bible" } },
    ],
  },
  closing: {
    heading: [{ text: "See where Rev. " }, { text: "Stella", accent: true }, { text: " is ministering next" }],
    cta: { label: "Upcoming events", href: "/events" },
  },
};
