// PLACEHOLDER CONTENT: replace with the client's real details
import type { Teaching } from "./types";

/** Books open their own shop page; video series go to Media. */
export function teachingHref(item: Pick<Teaching, "id" | "kind">): string {
  return item.kind === "book" ? `/shop/${item.id}` : "/media";
}

export const teachings: Teaching[] = [
  {
    id: "rooted-in-grace",
    kind: "video-series",
    title: "Rooted in Grace",
    blurb: "A seven-part series on standing firm in every season",
    image: { src: "/images/placeholders/teaching-video-01.jpg", alt: "A woman ministering on stage with a microphone" },
  },
  {
    id: "the-praying-woman",
    kind: "book",
    title: "The Praying Woman",
    blurb: "Building an unshakeable life of prayer",
    image: { src: "/images/placeholders/book-01.jpg", alt: "An open Bible resting outdoors" },
  },
  {
    id: "seasons-of-the-soul",
    kind: "video-series",
    title: "Seasons of the Soul",
    blurb: "Finding God's purpose in waiting, growing and harvest",
    image: { src: "/images/placeholders/teaching-video-02.jpg", alt: "A congregation worshipping before a lit stage" },
  },
  {
    id: "wells-of-wisdom",
    kind: "book",
    title: "Wells of Wisdom",
    blurb: "Daily insight from Proverbs for family and work",
    image: { src: "/images/placeholders/book-02.jpg", alt: "An open book on a wooden surface" },
  },
  {
    id: "daughters-of-zion",
    kind: "video-series",
    title: "Daughters of Zion",
    blurb: "Messages from the annual women's conference",
    image: { src: "/images/placeholders/teaching-video-03.jpg", alt: "A woman in a headwrap singing in worship" },
  },
  {
    id: "a-house-built-on-the-word",
    kind: "book",
    title: "A House Built on the Word",
    blurb: "Raising a home that honours God",
    image: { src: "/images/placeholders/book-03.jpg", alt: "A hand turning the page of a Bible" },
  },
];
