// PLACEHOLDER CONTENT: replace with the client's real details
import type { PageIntro, PlaceholderPage } from "./types";

export const pageIntros: Record<PlaceholderPage, PageIntro> = {
  media: {
    title: [{ text: "Messages & " }, { text: "media", accent: true }],
    intro: "Sermons, teaching series and moments from the ministry, gathered in one place.",
    images: [
      { src: "/images/placeholders/media-strip-01.jpg", alt: "A woman worshipping with an outstretched arm" },
      { src: "/images/placeholders/media-strip-02.jpg", alt: "Worshippers lifting their hands towards the stage" },
      { src: "/images/placeholders/media-strip-03.jpg", alt: "A woman worshipping with her arm raised" },
    ],
    comingSoon: "The full library of messages and teaching series is on its way.",
  },
  shop: {
    title: [{ text: "Books & " }, { text: "resources", accent: true }],
    intro: "Books and teaching resources to help you grow in faith, prayer and purpose.",
    images: [{ src: "/images/placeholders/shop-hero.jpg", alt: "An open Bible resting on a stone at the edge of a forest" }],
    comingSoon: "The bookshop is being prepared. New titles and resources will appear here soon.",
  },
  events: {
    title: [{ text: "Upcoming " }, { text: "gatherings", accent: true }],
    intro: "Conferences, retreats and services where Rev. Stella will be ministering.",
    images: [{ src: "/images/placeholders/events-hero.jpg", alt: "A raised hand silhouetted against stage lights" }],
    comingSoon: "The full events calendar is coming soon. Check back for dates near you.",
  },
};
