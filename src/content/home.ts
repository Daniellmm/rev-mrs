// PLACEHOLDER CONTENT: replace with the client's real details
import type { HomeContent } from "./types";
import { collage } from "./collage";

export const homeContent: HomeContent = {
  hero: {
    label: "WELCOME TO THE MINISTRY OF",
    tagline: "Teaching the Word. Restoring hope. Raising a faithful generation.",
    portrait: { src: "/images/rev/hero-cutout.png", alt: "Rev. Stellamaris Ajetomobi preaching into a microphone" },
    primaryCta: { label: "Watch messages", href: "/media" },
    secondaryCta: { label: "About Rev. Stella", href: "/about" },
  },
  meet: {
    sideLabel: "OUR PASTOR",
    label: "MEET THE PASTOR",
    heading: [{ text: "A voice of " }, { text: "grace", accent: true }, { text: " for this generation" }],
    paragraphs: [
      "For more than three decades, Rev. Stella has taught the Word of God with warmth, clarity and conviction, calling people back to a living faith that holds in every season.",
      "A mother in the faith to many, Rev. Stella mentors women, families and young leaders across the nations, and leads gatherings where prayer, worship and the Word come together.",
    ],
    stats: [
      { value: 30, suffix: "+", label: "Years of ministry" },
      { value: 12, suffix: "+", label: "Books authored" },
      { value: 20, suffix: "+", label: "Nations reached" },
      { value: 1994, suffix: "", label: "Ordained" },
    ],
    portrait: { src: "/images/rev/meet-portrait.jpg", alt: "Rev. Stella smiling warmly, in a green dress and hat" },
    cta: { label: "Learn more about Rev. Stella", href: "/about" },
  },
  teachings: {
    label: "DISCOVER",
    heading: [{ text: "A treasury of the " }, { text: "Word", accent: true }],
    intro: "Messages, series and books to strengthen your walk with God, wherever you are on the journey.",
    ctas: [
      { label: "Explore messages", href: "/media" },
      { label: "Browse the shop", href: "/shop" },
    ],
  },
  mission: {
    words: ["Faith", "Hope", "Love", "Purpose"],
    quote: [
      { text: "Raising a " },
      { text: "faithful", accent: true },
      { text: " generation through the timeless Word." },
    ],
  },
  newsletter: {
    heading: "Stay connected",
    text: "Receive fresh teachings, event news and words of encouragement in your inbox.",
  },
  social: {
    label: "ON SOCIAL MEDIA",
    heading: [{ text: "Follow the " }, { text: "ministry", accent: true }],
    text: "Daily encouragement, event updates and new messages from Rev. Stella, wherever you scroll.",
    collage: collage.slice(0, 6),
  },
};
