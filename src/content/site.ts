// PLACEHOLDER CONTENT: replace with the client's real details
import type { SiteSettings, SocialLink } from "./types";

export const siteSettings: SiteSettings = {
  wordmark: { caps: "REV.", accent: "Stella" },
  fullName: { title: "Rev.", first: "Stellamaris", last: "Ajetomobi" },
  description:
    "The ministry of Rev. Stella: teaching the Word, restoring hope and raising a faithful generation through messages, books and gatherings.",
  timeZone: "Africa/Lagos",
  nav: [
    { label: "Home", href: "/" },
    { label: "About", href: "/about" },
    { label: "Media", href: "/media" },
    { label: "Shop", href: "/shop" },
    { label: "Events", href: "/events", menu: "events" },
    { label: "Contact", href: "/contact" },
  ],
  give: { label: "Give", href: "#" },
  contact: { phone: "+234 000 000 0000", email: "hello@example.com" },
  scripture: {
    text: "Arise, shine; for thy light is come, and the glory of the LORD is risen upon thee.",
    reference: "Isaiah 60:1",
  },
  footerLine: "Stay inspired. A fresh word for every season, wherever you are.",
};

/** From https://linktr.ee/stellaajetomobi, plus the YouTube channel supplied separately. */
export const socialLinks: SocialLink[] = [
  { platform: "instagram", label: "Instagram", handle: "@stella.ajetomobi", href: "https://www.instagram.com/stella.ajetomobi" },
  { platform: "youtube", label: "YouTube", handle: "@stellaajetomobi", href: "https://www.youtube.com/@stellaajetomobi" },
  { platform: "facebook", label: "Facebook", handle: "Stella Ajetomobi", href: "https://www.facebook.com/Stella%20Ajetomobi" },
  { platform: "x", label: "X", handle: "@stellaajetomobi", href: "https://x.com/stellaajetomobi" },
  { platform: "tiktok", label: "TikTok", handle: "@stellaajetomobi", href: "https://www.tiktok.com/@stellaajetomobi" },
];
