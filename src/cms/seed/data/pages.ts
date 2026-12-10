// PLACEHOLDER CONTENT: replace with the client's real details
import type { PageIntro, PlaceholderPage } from "@/content/types";

export const pageIntros: Record<PlaceholderPage, PageIntro> = {
  events: {
    title: [{ text: "Upcoming " }, { text: "gatherings", accent: true }],
    intro: "Conferences, retreats and services where Rev. Stella will be ministering.",
    images: [{ src: "/images/placeholders/events-hero.jpg", alt: "A raised hand silhouetted against stage lights" }],
    comingSoon: "The full events calendar is coming soon. Check back for dates near you.",
  },
};
