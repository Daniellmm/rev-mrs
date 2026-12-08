import type { Metadata } from "next";
import { Hero } from "@/components/sections/home/Hero";
import { MeetPastor } from "@/components/sections/home/MeetPastor";
import { Teachings } from "@/components/sections/home/Teachings";
import { getHomeContent, getSiteSettings, getTeachings } from "@/lib/content";
import { getNextEvent } from "@/lib/next-event";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const [site, home, teachings, nextEvent] = await Promise.all([
    getSiteSettings(),
    getHomeContent(),
    getTeachings(),
    getNextEvent(),
  ]);

  return (
    <>
      <Hero hero={home.hero} wordmark={site.wordmark} nextEvent={nextEvent} timeZone={site.timeZone} />
      <MeetPastor meet={home.meet} />
      <Teachings teachings={home.teachings} items={teachings} />
    </>
  );
}
