import { MediaImage } from "@/components/media/MediaImage";
import { PlayVideoLink } from "@/components/media/PlayVideoLink";
import type { Video } from "@/content/types";
import { formatViews } from "@/lib/format";

/** A Short: a rounded portrait cover with the title and views on a bottom gradient. */
export function ShortCard({ video }: { video: Video }) {
  return (
    <li className="w-[170px] shrink-0 snap-start">
      <PlayVideoLink
        video={video}
        className="group relative block aspect-[9/16] overflow-hidden rounded-[14px] bg-neutral-900 shadow-[0_10px_30px_rgba(0,0,0,0.45)] transition-transform duration-500 ease-out motion-safe:hover:-translate-y-1"
      >
        <MediaImage
          asset={{ src: video.thumbnail, alt: "" }}
          sizes="170px"
          className="transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.04]"
        />
        <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/10 to-transparent" />
        <span className="absolute inset-x-0 bottom-0 p-3">
          <span className="line-clamp-3 font-sans text-[13px] font-semibold leading-snug text-paper">{video.title}</span>
          <span className="mt-1 block font-sans text-xs text-paper/70">{formatViews(video.views)}</span>
        </span>
      </PlayVideoLink>
    </li>
  );
}
