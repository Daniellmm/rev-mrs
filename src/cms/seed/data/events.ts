// PLACEHOLDER CONTENT: replace with the client's real details.
// Only Back to Bethel Retreat (BBR) is a real programme name; its blurb and photo are stand-ins.
// The About text, questions, gallery photos, venues and registration states are all stand-ins too.
import type { EventItem, EventProgramme, EventsContent, Faq, ImageAsset, WordForToday } from "@/content/types";
import { eventsUi } from "@/content/ui";

const photo = {
  hall: { src: "/images/placeholders/event-01.jpg", alt: "A packed hall of worshippers raising their hands" },
  prayer: { src: "/images/placeholders/event-02.jpg", alt: "A woman with bowed head praying in an auditorium" },
  stage: { src: "/images/placeholders/event-03.jpg", alt: "Worshippers raising their hands in front of a stage" },
  hand: { src: "/images/placeholders/events-hero.jpg", alt: "A raised hand silhouetted against stage lights" },
  raised: { src: "/images/placeholders/about-collage-02.jpg", alt: "A woman raising her hand during a worship service" },
  singing: { src: "/images/placeholders/teaching-video-03.jpg", alt: "A woman in a headwrap singing in worship" },
} satisfies Record<string, ImageAsset>;

const cost: Faq = {
  question: "Does it cost anything?",
  answer: "No. It is free to attend, and a love offering is taken for those who wish to give.",
};

/** The gatherings in the Events menu, in menu order. */
export const eventProgrammes: EventProgramme[] = [
  {
    slug: "back-to-bethel-retreat",
    title: "Back to Bethel Retreat",
    heading: [{ text: "Back to " }, { text: "Bethel", accent: true }, { text: " Retreat" }],
    short: "BBR",
    blurb: "A retreat to step away, return to the place of first love and meet God afresh.",
    image: { src: "/images/placeholders/events-hero.jpg", alt: "A raised hand silhouetted against stage lights" },
    about: [
      "Back to Bethel is a time set apart to step away from the noise and return to the place where you first met God. Like Jacob at Bethel, we come expecting Him to speak.",
      "The days are spent in worship, the Word and prayer, with quiet hours to rest and reflect. Come alone or bring a friend.",
    ],
    faqs: [
      { question: "Who should attend?", answer: "Anyone who is hungry for a fresh encounter with God, whether you have walked with Him for years or are just starting out." },
      { question: "What should I bring?", answer: "Your Bible, a notebook and comfortable clothes. Everything else is provided." },
      cost,
    ],
    gallery: [photo.hand, photo.stage, photo.prayer],
  },
  {
    slug: "arise-and-shine-conference",
    title: "Arise & Shine Conference",
    heading: [{ text: "Arise & " }, { text: "Shine", accent: true }, { text: " Conference" }],
    blurb: "A conference calling believers to rise into purpose and shine where God has placed them.",
    image: { src: "/images/placeholders/event-01.jpg", alt: "A packed hall of worshippers raising their hands" },
    about: [
      "Arise & Shine is a conference for believers who sense that God is calling them higher. Over a day of teaching and worship, Rev. Stella opens the Word on purpose, calling and influence.",
      "Expect practical teaching you can take home, times of ministry and prayer, and a room full of people pressing in together.",
    ],
    faqs: [
      { question: "Who should attend?", answer: "Believers of every age who want to grow in purpose, and church teams who want to be stirred together." },
      { question: "What time should I arrive?", answer: "Doors open an hour before the first session. Arrive early to find a seat." },
      cost,
    ],
    gallery: [photo.hall, photo.raised, photo.stage],
  },
  {
    slug: "women-of-purpose-retreat",
    title: "Women of Purpose Retreat",
    heading: [{ text: "Women of " }, { text: "Purpose", accent: true }, { text: " Retreat" }],
    blurb: "A weekend for women to rest, be refreshed and be equipped for the next season.",
    image: { src: "/images/placeholders/event-02.jpg", alt: "A woman with bowed head praying in an auditorium" },
    about: [
      "Women of Purpose is a weekend for women to rest, be refreshed and be equipped for the season ahead. There is space to breathe, to worship and to be ministered to.",
      "Sessions cover identity, family and calling, with times of prayer and fellowship in between.",
    ],
    faqs: [
      { question: "Who should attend?", answer: "Women of every age and stage of life." },
      { question: "Is accommodation included?", answer: "Details of rooms and meals are shared when registration opens." },
      cost,
    ],
    gallery: [photo.prayer, photo.singing, photo.raised],
  },
  {
    slug: "a-night-of-worship",
    title: "A Night of Worship",
    heading: [{ text: "A Night of " }, { text: "Worship", accent: true }],
    blurb: "An evening given wholly to worship, prayer and the presence of God.",
    image: { src: "/images/placeholders/event-03.jpg", alt: "Worshippers raising their hands in front of a stage" },
    about: [
      "A Night of Worship is an evening given wholly to worship, prayer and the presence of God. There is no long programme: just hearts lifted to Him.",
      "Come as you are, and stay as long as you can.",
    ],
    faqs: [
      { question: "How long does it last?", answer: "It starts in the evening and usually runs for three to four hours." },
      { question: "Can I bring children?", answer: "Yes. Families are welcome." },
      cost,
    ],
    gallery: [photo.stage, photo.hall, photo.singing],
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
    visitWebsite: "Visit website",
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
    venue: "Bethel Hall, 12 Allen Avenue, Ikeja",
    description: "A day of teaching, worship and prayer on rising into purpose.",
    registration: "open",
  },
  {
    id: "women-of-purpose-2027",
    title: "Women of Purpose Retreat",
    startsAt: "2027-06-19T09:00:00+01:00",
    location: "Abuja, Nigeria",
    image: { src: "/images/placeholders/event-02.jpg", alt: "A woman with bowed head praying in an auditorium" },
    programme: "women-of-purpose-retreat",
    endsAt: "2027-06-21T16:00:00+01:00",
    venue: "Gracehill Retreat Centre, Jabi",
    description: "Three days away to rest, be refreshed and be equipped.",
    registration: "soon",
  },
  {
    id: "night-of-worship-2027",
    title: "A Night of Worship",
    startsAt: "2027-10-02T18:00:00+01:00",
    location: "Port Harcourt, Nigeria",
    image: { src: "/images/placeholders/event-03.jpg", alt: "Worshippers raising their hands in front of a stage" },
    programme: "a-night-of-worship",
    venue: "Living Waters Auditorium, Trans Amadi",
    description: "An evening given wholly to worship and prayer.",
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
