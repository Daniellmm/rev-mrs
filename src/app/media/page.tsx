import type { Metadata } from "next";
import { ComingSoon } from "@/components/sections/shared/ComingSoon";
import { PageHero } from "@/components/sections/shared/PageHero";
import { getPageIntro } from "@/lib/content";

export const metadata: Metadata = { title: "Media" };

export default async function MediaPage() {
  const intro = await getPageIntro("media");
  return (
    <>
      <PageHero intro={intro} variant="strips" />
      <ComingSoon text={intro.comingSoon} />
    </>
  );
}
