import { PlayAudioButton } from "@/components/audio/PlayAudioButton";
import type { AudioMessage } from "@/content/types";
import { formatDuration } from "@/lib/format";
import { AudioCover } from "./AudioCover";

/** An audio message: its typographic cover, with the title and length underneath. */
export function AudioCard({ track, queue }: { track: AudioMessage; queue: AudioMessage[] }) {
  return (
    <li className="w-[196px] shrink-0 snap-start md:w-[200px]">
      <PlayAudioButton track={track} queue={queue} className="relative rounded-md">
        <span className="block transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1">
          <AudioCover track={track} />
        </span>
        <span className="mt-3 block font-sans text-[15px] font-semibold leading-snug text-paper">{track.title}</span>
        <span className="mt-1 block font-sans text-[13px] text-paper/55">
          {formatDuration(track.duration)}
          {track.placeholder && " · Placeholder"}
        </span>
      </PlayAudioButton>
    </li>
  );
}
