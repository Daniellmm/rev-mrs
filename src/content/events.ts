// PLACEHOLDER CONTENT: replace with the client's real details
import type { EventItem, WordForToday } from "./types";

export const events: EventItem[] = [
  {
    id: "arise-and-shine-2027",
    title: "Arise & Shine Conference",
    startsAt: "2027-03-13T10:00:00+01:00",
    location: "Lagos, Nigeria",
    image: { src: "/images/placeholders/event-01.jpg", alt: "A packed hall of worshippers raising their hands" },
  },
  {
    id: "women-of-purpose-2027",
    title: "Women of Purpose Retreat",
    startsAt: "2027-06-19T09:00:00+01:00",
    location: "Abuja, Nigeria",
    image: { src: "/images/placeholders/event-02.jpg", alt: "A woman with bowed head praying in an auditorium" },
  },
  {
    id: "night-of-worship-2027",
    title: "A Night of Worship",
    startsAt: "2027-10-02T18:00:00+01:00",
    location: "Port Harcourt, Nigeria",
    image: { src: "/images/placeholders/event-03.jpg", alt: "Worshippers raising their hands in front of a stage" },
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
