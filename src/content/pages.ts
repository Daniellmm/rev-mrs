// PLACEHOLDER CONTENT: replace with the client's real details
import type { PageIntro, PlaceholderPage } from "./types";

export const pageIntros: Record<PlaceholderPage, PageIntro> = {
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
