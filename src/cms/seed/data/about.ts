// PLACEHOLDER CONTENT: replace with the client's real details
import type { AboutContent } from "@/content/types";
import { aboutUi } from "@/content/ui";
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
      { id: "divine-visitation", title: "Divine Visitation", year: 2010, blurb: "Positioning your life for the presence of God.", image: { src: "/images/rev/books/divine-visitation.png", alt: "The book Divine Visitation by Stella Ajetomobi" } },
      { id: "dressing-for-your-destination", title: "Dressing for Your Destination", year: 2013, blurb: "Preparing today for the future God has promised.", image: { src: "/images/rev/books/dressing-for-your-destination.png", alt: "The book Dressing for Your Destination by Stella Ajetomobi" } },
      { id: "solitude", title: "Solitude", year: 2016, blurb: "Alone with God, in the quiet place.", image: { src: "/images/rev/books/solitude.png", alt: "The book Solitude by Stella Ajetomobi" } },
      { id: "the-prepared-bride", title: "The Prepared Bride", year: 2019, blurb: "Making ready for the season God is bringing you into.", image: { src: "/images/rev/books/the-prepared-bride.png", alt: "The book The Prepared Bride by Stella Ajetomobi" } },
      { id: "raising-a-balanced-child", title: "Raising a Balanced Child", year: 2025, blurb: "Faith-filled parenting in the 21st century.", image: { src: "/images/rev/books/raising-a-balanced-child.png", alt: "The book Raising a Balanced Child by Stella Ajetomobi" } },
    ],
  },
  closing: {
    heading: [{ text: "See where Rev. " }, { text: "Stella", accent: true }, { text: " is ministering next" }],
    cta: aboutUi.closingCta,
  },
};
