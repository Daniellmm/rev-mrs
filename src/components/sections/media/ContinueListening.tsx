"use client";

import { useState, useSyncExternalStore } from "react";
import { useAudioPlayer } from "@/components/audio/AudioPlayerProvider";
import { PlayAudioButton } from "@/components/audio/PlayAudioButton";
import { mediaContent } from "@/content/media";
import { inProgressIds, minutesLeft } from "@/lib/audio-progress";
import { AudioCover } from "./AudioCover";
import { Rail } from "./Rail";

const noop = () => () => {};

/** False in the server HTML and during hydration, true once the page is running in the browser. */
function useMounted(): boolean {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}

/**
 * Audio the visitor stopped part-way through, most recent first. Browser-only (it reads saved
 * positions), so it is absent from the server HTML. Which cards show is fixed when the row
 * mounts, so a message crossing the 30-second mark mid-listen doesn't push the page down;
 * the bars and "min left" on those cards stay live.
 */
export function ContinueListening() {
  const { tracks, progress } = useAudioPlayer();
  const mounted = useMounted();
  const [shownIds, setShownIds] = useState<string[] | null>(null);

  if (mounted && shownIds === null) setShownIds(inProgressIds(progress));
  if (!shownIds) return null;

  const items = shownIds.flatMap((id) => {
    const track = tracks.find((t) => t.id === id);
    const entry = progress.tracks[id];
    return track && entry ? [{ track, entry }] : [];
  });
  if (items.length === 0) return null;

  return (
    <Rail id="continue" title={mediaContent.rails.continue}>
      {items.map(({ track, entry }) => (
        <li key={track.id} className="w-[196px] shrink-0 snap-start md:w-[200px]">
          <PlayAudioButton track={track} queue={tracks} className="relative rounded-md">
            <span className="block transition-transform duration-500 ease-out motion-safe:group-hover:-translate-y-1">
              <AudioCover track={track} />
            </span>
            <span aria-hidden="true" className="mt-2.5 block h-[3px] overflow-hidden rounded-full bg-paper/15">
              <span
                className="block h-full rounded-full bg-accent"
                style={{ width: `${Math.min((entry.position / entry.duration) * 100, 100)}%` }}
              />
            </span>
            <span className="mt-3 block font-sans text-[15px] font-semibold leading-snug text-paper">{track.title}</span>
            <span className="mt-1 block font-sans text-[13px] text-paper/55">{minutesLeft(entry)} min left</span>
          </PlayAudioButton>
        </li>
      ))}
    </Rail>
  );
}
