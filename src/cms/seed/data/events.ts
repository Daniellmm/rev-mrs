// PLACEHOLDER CONTENT: replace with the client's real details.
// The events, their venues, descriptions and links are stand-ins.
import type { EventItem, EventsContent, WordForToday } from "@/content/types";
import { eventsUi } from "@/content/ui";

export const eventsContent: EventsContent = {
  menu: eventsUi.menu,
  labels: {
    nextUp: "Next up",
    upcoming: "Upcoming",
    register: "Register",
    visitWebsite: "Visit website",
  },
};

export const events: EventItem[] = [
  {
    id: "arise-and-shine-2027",
    title: "Arise & Shine Conference",
    startsAt: "2027-03-13T10:00:00+01:00",
    location: "Lagos, Nigeria",
    image: { src: "/images/placeholders/event-01.jpg", alt: "A packed hall of worshippers raising their hands" },
    venue: "Bethel Hall, 12 Allen Avenue, Ikeja",
    description: "A day of teaching, worship and prayer on rising into purpose.",
    link: { href: "https://example.org/arise-and-shine/register", kind: "register" },
  },
  {
    id: "women-of-purpose-2027",
    title: "Women of Purpose Retreat",
    startsAt: "2027-06-19T09:00:00+01:00",
    location: "Abuja, Nigeria",
    image: { src: "/images/placeholders/event-02.jpg", alt: "A woman with bowed head praying in an auditorium" },
    endsAt: "2027-06-21T16:00:00+01:00",
    venue: "Gracehill Retreat Centre, Jabi",
    description: "Three days away to rest, be refreshed and be equipped.",
    link: { href: "https://example.org/women-of-purpose", kind: "website" },
  },
  {
    id: "night-of-worship-2027",
    title: "A Night of Worship",
    startsAt: "2027-10-02T18:00:00+01:00",
    location: "Port Harcourt, Nigeria",
    image: { src: "/images/placeholders/event-03.jpg", alt: "Worshippers raising their hands in front of a stage" },
    venue: "Living Waters Auditorium, Trans Amadi",
    description: "An evening given wholly to worship and prayer.",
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
