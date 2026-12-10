import type { Metadata } from "next";
import { VideoPlayerProvider } from "@/components/media/VideoPlayerProvider";
import { AudioCard } from "@/components/sections/media/AudioCard";
import { ContinueListening } from "@/components/sections/media/ContinueListening";
import { MessageCard } from "@/components/sections/media/MessageCard";
import { Rail } from "@/components/sections/media/Rail";
import { ShortCard } from "@/components/sections/media/ShortCard";
import { Spotlight } from "@/components/sections/media/Spotlight";
import { SubscribeBand } from "@/components/sections/media/SubscribeBand";
import { mediaPage } from "@/cms/seed/data/media";
import { channelLinks, mediaContent } from "@/content/ui";
import { getMediaLibrary } from "@/lib/media";

export const metadata: Metadata = { title: "Media", description: mediaPage.description };

export default async function MediaPage() {
  const library = await getMediaLibrary();
  const { rails, seeAll } = mediaContent;

  return (
    <div className="bg-ink text-paper">
      <h1 className="sr-only">{mediaPage.title}</h1>

      <VideoPlayerProvider messages={library.messages} shorts={library.shorts}>
        <Spotlight slides={library.spotlight} />

        <div className="mt-14 flex flex-col gap-14 md:mt-20 md:gap-20">
          <ContinueListening />
          {library.messages.length > 0 && (
            <Rail id="messages" title={rails.messages} action={{ label: seeAll, href: channelLinks.videos }}>
              {library.messages.map((video) => (
                <MessageCard key={video.id} video={video} />
              ))}
            </Rail>
          )}
          {library.shorts.length > 0 && (
            <Rail id="shorts" title={rails.shorts} action={{ label: seeAll, href: channelLinks.shorts }}>
              {library.shorts.map((video) => (
                <ShortCard key={video.id} video={video} />
              ))}
            </Rail>
          )}
          {library.audio.length > 0 && (
            <Rail id="listen" title={rails.listen}>
              {library.audio.map((track) => (
                <AudioCard key={track.id} track={track} queue={library.audio} />
              ))}
            </Rail>
          )}
        </div>

        <SubscribeBand />
      </VideoPlayerProvider>
    </div>
  );
}
