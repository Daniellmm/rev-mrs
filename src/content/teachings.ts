// PLACEHOLDER CONTENT: replace with the client's real details
import type { Teaching } from "./types";

/** Books open their own shop page; video series go to Media. A book's image is its mockup, shown whole. */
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
    id: "raising-a-balanced-child",
    kind: "book",
    title: "Raising a Balanced Child",
    blurb: "Faith-filled parenting in the 21st century",
    image: { src: "/images/rev/books/raising-a-balanced-child.png", alt: "The book Raising a Balanced Child by Stella Ajetomobi" },
  },
  {
    id: "seasons-of-the-soul",
    kind: "video-series",
    title: "Seasons of the Soul",
    blurb: "Finding God's purpose in waiting, growing and harvest",
    image: { src: "/images/placeholders/teaching-video-02.jpg", alt: "A congregation worshipping before a lit stage" },
  },
  {
    id: "solitude",
    kind: "book",
    title: "Solitude",
    blurb: "Alone with God, in the quiet place",
    image: { src: "/images/rev/books/solitude.png", alt: "The book Solitude by Stella Ajetomobi" },
  },
  {
    id: "daughters-of-zion",
    kind: "video-series",
    title: "Daughters of Zion",
    blurb: "Messages from the annual women's conference",
    image: { src: "/images/placeholders/teaching-video-03.jpg", alt: "A woman in a headwrap singing in worship" },
  },
  {
    id: "the-prepared-bride",
    kind: "book",
    title: "The Prepared Bride",
    blurb: "Making ready for the season God is bringing you into",
    image: { src: "/images/rev/books/the-prepared-bride.png", alt: "The book The Prepared Bride by Stella Ajetomobi" },
  },
];
