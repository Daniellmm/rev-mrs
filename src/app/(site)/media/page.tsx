import type { Metadata } from "next";
import { MediaLive } from "@/components/live/MediaLive";
import { MediaView } from "@/components/views/MediaView";
import { getMediaPageContent } from "@/lib/content";
import { getLiveGlobal } from "@/lib/live-content";
import { getMediaLibrary } from "@/lib/media";

export async function generateMetadata(): Promise<Metadata> {
  const content = await getMediaPageContent();
  return { title: "Media", description: content.description };
}

export default async function MediaPage() {
  const [library, content, mediaDoc] = await Promise.all([getMediaLibrary(), getMediaPageContent(), getLiveGlobal("media-page")]);
  // In Draft Mode the page follows the dashboard's form; visitors get the same view, drawn here.
  if (mediaDoc) return <MediaLive mediaDoc={mediaDoc} library={library} />;
  return <MediaView content={content} library={library} />;
}
