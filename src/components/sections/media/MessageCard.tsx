import { MediaImage } from "@/components/media/MediaImage";
import { PlayVideoLink } from "@/components/media/PlayVideoLink";
import type { Video } from "@/content/types";
import { formatDate, formatViews } from "@/lib/format";

/** A full-length message: its designed thumbnail, with the title, date and views underneath. */
export function MessageCard({ video }: { video: Video }) {
  return (
    <li className="w-[78vw] shrink-0 snap-start sm:w-[330px]">
      <PlayVideoLink video={video} className="group block rounded-xl">
        <div data-video-frame className="relative aspect-video overflow-hidden rounded-xl bg-neutral-900 shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1">
          <MediaImage
            asset={{ src: video.thumbnail, alt: "" }}
            sizes="(min-width: 640px) 330px, 78vw"
            className="transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
          />
        </div>
        <p className="mt-3 line-clamp-2 font-sans text-[15px] font-semibold leading-snug text-paper">{video.title}</p>
        <p className="mt-1 font-sans text-[13px] text-paper/55">
          {formatDate(video.publishedAt)} · {formatViews(video.views)}
        </p>
      </PlayVideoLink>
    </li>
  );
}
