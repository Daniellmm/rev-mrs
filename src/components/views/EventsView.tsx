import { NextUp } from "@/components/sections/events/NextUp";
import { ProgrammeCards } from "@/components/sections/events/ProgrammeCards";
import { UpcomingList } from "@/components/sections/events/UpcomingList";
import { ComingSoon } from "@/components/sections/shared/ComingSoon";
import { PageHero } from "@/components/sections/shared/PageHero";
import type { EventItem, EventProgramme, EventsContent, PageIntro } from "@/content/types";

/**
 * The Events page's sections, drawn from mapped content for visitors and the live preview alike:
 * the next gathering, the later dates by month, then the programmes. With no dates to come, the
 * "coming soon" text stands in for the first two.
 */
export function EventsView({
  intro,
  content,
  upcoming,
  programmes,
  timeZone,
}: {
  intro: PageIntro;
  content: EventsContent;
  upcoming: EventItem[];
  programmes: EventProgramme[];
  timeZone: string;
}) {
  const [next, ...later] = upcoming;
  return (
    <>
      <PageHero intro={intro} variant="single" />
      {next ? (
        <>
          <NextUp event={next} labels={content.labels} timeZone={timeZone} />
          <UpcomingList events={later} labels={content.labels} timeZone={timeZone} />
        </>
      ) : (
        <ComingSoon text={intro.comingSoon} />
      )}
      <ProgrammeCards programmes={programmes} heading={content.labels.gatherings} />
    </>
  );
}
