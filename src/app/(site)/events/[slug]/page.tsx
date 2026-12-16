import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Faqs } from "@/components/sections/events/Faqs";
import { Gallery } from "@/components/sections/events/Gallery";
import { ProgrammeAbout } from "@/components/sections/events/ProgrammeAbout";
import { ProgrammeDates } from "@/components/sections/events/ProgrammeDates";
import { PageHero } from "@/components/sections/shared/PageHero";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { getEventProgramme, getEventProgrammes, getEventsContent, getSiteSettings } from "@/lib/content";
import { programmeEvents } from "@/lib/events";
import { slugParams } from "@/lib/static-params";
import { getUpcomingEvents } from "@/lib/upcoming-events";

/** Every programme page is built ahead of time. (Cache Components: no `dynamicParams`; unknown slugs 404.) */
export async function generateStaticParams() {
  return slugParams((await getEventProgrammes()).map(({ slug }) => slug));
}

export async function generateMetadata({ params }: PageProps<"/events/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const programme = await getEventProgramme(slug);
  return programme ? { title: programme.title, description: programme.blurb } : {};
}

/**
 * Same shape as the shop item pages: `params` is read inside Suspense so every programme link shares
 * one prefetched shell. The fallback holds the hero's height so nothing jumps.
 */
export default function EventProgrammePage({ params }: PageProps<"/events/[slug]">) {
  return (
    <Suspense fallback={<section aria-hidden="true" className="min-h-[85svh] bg-ink" />}>
      <EventProgramme params={params} />
    </Suspense>
  );
}

async function EventProgramme({ params }: { params: PageProps<"/events/[slug]">["params"] }) {
  const { slug } = await params;
  const [programme, content, upcoming, site] = await Promise.all([
    getEventProgramme(slug),
    getEventsContent(),
    getUpcomingEvents(),
    getSiteSettings(),
  ]);
  if (!programme) notFound();
  const { programmePage, labels } = content;

  return (
    <>
      <PageHero variant="single" intro={{ title: programme.heading, intro: programme.blurb, images: [programme.image], comingSoon: "" }} />
      <ProgrammeAbout paragraphs={programme.about} heading={labels.about} />
      <ProgrammeDates
        events={programmeEvents(upcoming, programme.slug)}
        labels={labels}
        comingSoon={programmePage.comingSoon}
        timeZone={site.timeZone}
      />
      <Faqs faqs={programme.faqs} heading={labels.faqs} />
      <Gallery images={programme.gallery} heading={labels.gallery} />
      <section className="paper py-16 md:py-24">
        <Container className="flex justify-center">
          <Button href={programmePage.cta.href} variant="outline-dark">
            {programmePage.cta.label}
          </Button>
        </Container>
      </section>
    </>
  );
}
