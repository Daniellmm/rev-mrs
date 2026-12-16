// PLACEHOLDER CONTENT: replace with the client's real details.
// Only Back to Bethel Retreat (BBR) is a real programme name; its blurb and photo are stand-ins.
import type { EventItem, EventProgramme, EventsContent, WordForToday } from "@/content/types";
import { eventsUi } from "@/content/ui";

/** The gatherings in the Events menu, in menu order. */
export const eventProgrammes: EventProgramme[] = [
  {
    slug: "back-to-bethel-retreat",
    title: "Back to Bethel Retreat",
    heading: [{ text: "Back to " }, { text: "Bethel", accent: true }, { text: " Retreat" }],
    short: "BBR",
    blurb: "A retreat to step away, return to the place of first love and meet God afresh.",
    image: { src: "/images/placeholders/events-hero.jpg", alt: "A raised hand silhouetted against stage lights" },
    about: [],
    faqs: [],
    gallery: [],
  },
  {
    slug: "arise-and-shine-conference",
    title: "Arise & Shine Conference",
    heading: [{ text: "Arise & " }, { text: "Shine", accent: true }, { text: " Conference" }],
    blurb: "A conference calling believers to rise into purpose and shine where God has placed them.",
    image: { src: "/images/placeholders/event-01.jpg", alt: "A packed hall of worshippers raising their hands" },
    about: [],
    faqs: [],
    gallery: [],
  },
  {
    slug: "women-of-purpose-retreat",
    title: "Women of Purpose Retreat",
    heading: [{ text: "Women of " }, { text: "Purpose", accent: true }, { text: " Retreat" }],
    blurb: "A weekend for women to rest, be refreshed and be equipped for the next season.",
    image: { src: "/images/placeholders/event-02.jpg", alt: "A woman with bowed head praying in an auditorium" },
    about: [],
    faqs: [],
    gallery: [],
  },
  {
    slug: "a-night-of-worship",
    title: "A Night of Worship",
    heading: [{ text: "A Night of " }, { text: "Worship", accent: true }],
    blurb: "An evening given wholly to worship, prayer and the presence of God.",
    image: { src: "/images/placeholders/event-03.jpg", alt: "Worshippers raising their hands in front of a stage" },
    about: [],
    faqs: [],
    gallery: [],
  },
];

export const eventsContent: EventsContent = {
  menu: eventsUi.menu,
  programmePage: {
    comingSoon: "Dates, venue and registration are coming soon. Check back for details.",
    cta: eventsUi.programmeCta,
  },
  labels: {
    nextUp: "Next up",
    upcoming: "Upcoming",
    gatherings: "Our gatherings",
    about: "About",
    programmeDates: "Dates",
    faqs: "Good to know",
    gallery: "Gallery",
    register: "Register",
    registrationSoon: "Registration opens soon",
    viewProgramme: "About this gathering",
  },
};

export const events: EventItem[] = [
  {
    id: "arise-and-shine-2027",
    title: "Arise & Shine Conference",
    startsAt: "2027-03-13T10:00:00+01:00",
    location: "Lagos, Nigeria",
    image: { src: "/images/placeholders/event-01.jpg", alt: "A packed hall of worshippers raising their hands" },
    programme: "arise-and-shine-conference",
    registration: "none",
  },
  {
    id: "women-of-purpose-2027",
    title: "Women of Purpose Retreat",
    startsAt: "2027-06-19T09:00:00+01:00",
    location: "Abuja, Nigeria",
    image: { src: "/images/placeholders/event-02.jpg", alt: "A woman with bowed head praying in an auditorium" },
    programme: "women-of-purpose-retreat",
    registration: "none",
  },
  {
    id: "night-of-worship-2027",
    title: "A Night of Worship",
    startsAt: "2027-10-02T18:00:00+01:00",
    location: "Port Harcourt, Nigeria",
    image: { src: "/images/placeholders/event-03.jpg", alt: "Worshippers raising their hands in front of a stage" },
    programme: "a-night-of-worship",
    registration: "none",
  },
];

export const wordForToday: WordForToday = {
  title: "Grace for the next step",
  date: "2026-12-08",
  excerpt:
    "You do not need to see the whole staircase to take the next step. The same grace that carried you this far is already waiting where you are going. Walk in it today.",
  image: { src: "/images/placeholders/word-for-today.jpg", alt: "Morning light falling across an open Bible" },
  href: "/media",
};
