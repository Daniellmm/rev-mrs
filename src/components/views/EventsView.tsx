import { NextUp } from "@/components/sections/events/NextUp";
import { UpcomingList } from "@/components/sections/events/UpcomingList";
import { ComingSoon } from "@/components/sections/shared/ComingSoon";
import { PageHero } from "@/components/sections/shared/PageHero";
import type { EventItem, EventsContent, PageIntro } from "@/content/types";

/**
 * The Events page's sections, drawn from mapped content for visitors and the live preview alike:
 * the next event, then the later ones by month. With none to come, the "coming soon" text stands in.
 */
export function EventsView({
  intro,
  content,
  upcoming,
  timeZone,
}: {
  intro: PageIntro;
  content: EventsContent;
  upcoming: EventItem[];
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
    </>
  );
}
