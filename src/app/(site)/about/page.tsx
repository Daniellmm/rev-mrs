import type { Metadata } from "next";
import { AboutLive } from "@/components/live/AboutLive";
import { AboutView } from "@/components/views/AboutView";
import { getAboutContent, getSiteSettings } from "@/lib/content";
import { getLiveAboutBooks, getLiveGlobal } from "@/lib/live-content";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [about, site, aboutDoc, siteDoc, books] = await Promise.all([
    getAboutContent(),
    getSiteSettings(),
    getLiveGlobal("about"),
    getLiveGlobal("site-settings"),
    getLiveAboutBooks(),
  ]);
  // In Draft Mode the page follows the dashboard's form; visitors get the same view, drawn here.
  if (aboutDoc && siteDoc && books) return <AboutLive aboutDoc={aboutDoc} books={books} siteDoc={siteDoc} />;
  return <AboutView about={about} wordmark={site.wordmark} />;
}
