import type { Metadata } from "next";
import { Hero } from "@/components/sections/home/Hero";
import { MeetPastor } from "@/components/sections/home/MeetPastor";
import { Mission } from "@/components/sections/home/Mission";
import { Social } from "@/components/sections/home/Social";
import { Teachings } from "@/components/sections/home/Teachings";
import { WordForToday } from "@/components/sections/home/WordForToday";
import { getHomeContent, getSiteSettings, getSocialLinks, getTeachings, getWordForToday } from "@/lib/content";
import { getNextEvent } from "@/lib/next-event";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const [site, home, teachings, nextEvent, word, socialLinks] = await Promise.all([
    getSiteSettings(),
    getHomeContent(),
    getTeachings(),
    getNextEvent(),
    getWordForToday(),
    getSocialLinks(),
  ]);

  return (
    <>
      <Hero hero={home.hero} wordmark={site.wordmark} nextEvent={nextEvent} timeZone={site.timeZone} />
      <MeetPastor meet={home.meet} />
      <Teachings teachings={home.teachings} items={teachings} />
      <WordForToday word={word} />
      <Mission mission={home.mission} newsletter={home.newsletter} />
      <Social social={home.social} links={socialLinks} />
    </>
  );
}
