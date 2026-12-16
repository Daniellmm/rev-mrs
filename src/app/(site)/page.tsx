import type { Metadata } from "next";
import { HomeLive } from "@/components/live/HomeLive";
import { HomeView } from "@/components/views/HomeView";
import { getHomeContent, getSiteSettings, getSocialLinks, getTeachings, getWordForToday } from "@/lib/content";
import { getLiveGlobal } from "@/lib/live-content";
import { getNextEvent } from "@/lib/upcoming-events";

export const metadata: Metadata = { title: "Home" };

export default async function HomePage() {
  const [site, home, teachings, nextEvent, word, socialLinks, homeDoc, wordDoc, siteDoc] = await Promise.all([
    getSiteSettings(),
    getHomeContent(),
    getTeachings(),
    getNextEvent(),
    getWordForToday(),
    getSocialLinks(),
    getLiveGlobal("home"),
    getLiveGlobal("word-for-today"),
    getLiveGlobal("site-settings"),
  ]);

  // In Draft Mode the page follows the dashboard's form; visitors get the same view, drawn here.
  if (homeDoc && wordDoc && siteDoc) return <HomeLive homeDoc={homeDoc} wordDoc={wordDoc} siteDoc={siteDoc} nextEvent={nextEvent} />;
  return (
    <HomeView
      home={home}
      teachings={teachings}
      word={word}
      socialLinks={socialLinks}
      fullName={site.fullName}
      timeZone={site.timeZone}
      nextEvent={nextEvent}
    />
  );
}
