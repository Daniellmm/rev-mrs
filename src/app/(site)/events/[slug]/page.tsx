import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ComingSoon } from "@/components/sections/shared/ComingSoon";
import { PageHero } from "@/components/sections/shared/PageHero";
import { getEventProgramme, getEventProgrammes, getEventsContent } from "@/lib/content";
import { slugParams } from "@/lib/static-params";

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
  const [programme, content] = await Promise.all([getEventProgramme(slug), getEventsContent()]);
  if (!programme) notFound();
  const { comingSoon, cta } = content.programmePage;

  return (
    <>
      <PageHero
        variant="single"
        intro={{ title: programme.heading, intro: programme.blurb, images: [programme.image], comingSoon }}
      />
      <ComingSoon text={comingSoon} cta={cta} />
    </>
  );
}
