import type { Metadata } from "next";
import { AboutHero } from "@/components/sections/about/AboutHero";
import { BigQuote } from "@/components/sections/about/BigQuote";
import { BooksSlider } from "@/components/sections/about/BooksSlider";
import { ClosingCta } from "@/components/sections/about/ClosingCta";
import { Journey } from "@/components/sections/about/Journey";
import { Story } from "@/components/sections/about/Story";
import { getAboutContent, getSiteSettings } from "@/lib/content";

export const metadata: Metadata = { title: "About" };

export default async function AboutPage() {
  const [about, site] = await Promise.all([getAboutContent(), getSiteSettings()]);
  return (
    <>
      <AboutHero hero={about.hero} wordmark={site.wordmark} />
      <Story story={about.story} />
      <BigQuote quote={about.quote} />
      <Journey journey={about.journey} />
      <BooksSlider books={about.books} />
      <ClosingCta closing={about.closing} />
    </>
  );
}
