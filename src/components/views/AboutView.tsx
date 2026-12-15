import { AboutHero } from "@/components/sections/about/AboutHero";
import { BigQuote } from "@/components/sections/about/BigQuote";
import { BooksSlider } from "@/components/sections/about/BooksSlider";
import { ClosingCta } from "@/components/sections/about/ClosingCta";
import { Journey } from "@/components/sections/about/Journey";
import { Story } from "@/components/sections/about/Story";
import type { AboutContent, SiteSettings } from "@/content/types";

/** The About page's sections, drawn from mapped content for visitors and the live preview alike. */
export function AboutView({ about, wordmark }: { about: AboutContent; wordmark: SiteSettings["wordmark"] }) {
  return (
    <>
      <AboutHero hero={about.hero} wordmark={wordmark} />
      <Story story={about.story} />
      <BigQuote quote={about.quote} />
      <Journey journey={about.journey} />
      <BooksSlider books={about.books} />
      <ClosingCta closing={about.closing} />
    </>
  );
}
