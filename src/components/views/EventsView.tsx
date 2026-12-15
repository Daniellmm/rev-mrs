import { ComingSoon } from "@/components/sections/shared/ComingSoon";
import { PageHero } from "@/components/sections/shared/PageHero";
import type { PageIntro } from "@/content/types";

/** The Events page's sections, drawn from mapped content for visitors and the live preview alike. */
export function EventsView({ intro }: { intro: PageIntro }) {
  return (
    <>
      <PageHero intro={intro} variant="single" />
      <ComingSoon text={intro.comingSoon} />
    </>
  );
}
