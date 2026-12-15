import { Hero } from "@/components/sections/home/Hero";
import { MeetPastor } from "@/components/sections/home/MeetPastor";
import { Mission } from "@/components/sections/home/Mission";
import { Social } from "@/components/sections/home/Social";
import { Teachings } from "@/components/sections/home/Teachings";
import { WordForToday } from "@/components/sections/home/WordForToday";
import type { EventItem, HomeContent, SiteSettings, SocialLink, Teaching, WordForToday as Word } from "@/content/types";

export type HomeViewProps = {
  home: HomeContent;
  teachings: Teaching[];
  word: Word;
  socialLinks: SocialLink[];
  fullName: SiteSettings["fullName"];
  timeZone: string;
  nextEvent: EventItem | null;
};

/** The Home page's sections, drawn from mapped content for visitors and the live preview alike. */
export function HomeView({ home, teachings, word, socialLinks, fullName, timeZone, nextEvent }: HomeViewProps) {
  return (
    <>
      <Hero hero={home.hero} fullName={fullName} nextEvent={nextEvent} timeZone={timeZone} />
      <MeetPastor meet={home.meet} />
      <Teachings teachings={home.teachings} items={teachings} />
      <WordForToday word={word} />
      <Mission mission={home.mission} newsletter={home.newsletter} />
      <Social social={home.social} links={socialLinks} />
    </>
  );
}
