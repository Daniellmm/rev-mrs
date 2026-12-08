import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/shared/ComingSoon";
import { PageHero } from "@/components/sections/shared/PageHero";
import { getPageIntro } from "@/lib/content";

export const metadata: Metadata = { title: "Events" };

export default async function EventsPage() {
  const intro = await getPageIntro("events");
  return (
    <>
      <PageHero intro={intro} variant="single" />
      <ComingSoon text={intro.comingSoon} />
    </>
  );
}
