import { COVER_STYLES } from "@/components/ui/cover-styles";
import type { AudioMessage } from "@/content/types";

const SIZES = {
  card: { box: "w-full rounded-md p-4", mark: "text-[10px]", plain: "text-2xl", accent: "text-[1.9rem]" },
  hero: { box: "w-full rounded-2xl p-7", mark: "text-xs", plain: "text-4xl", accent: "text-[2.9rem]" },
  art: { box: "h-[46px] w-[46px] shrink-0 rounded-lg", mark: "", plain: "", accent: "" },
} as const;

/** A typographic cover for an audio message (Drive files have no artwork). Decorative. */
export function AudioCover({ track, size = "card" }: { track: AudioMessage; size?: keyof typeof SIZES }) {
  const style = COVER_STYLES[track.cover];
  const sizing = SIZES[size];

  if (size === "art") return <span aria-hidden="true" className={`block ${sizing.box} ${style.box}`} />;

  return (
    <span aria-hidden="true" className={`relative flex aspect-square flex-col justify-end overflow-hidden ${sizing.box} ${style.box}`}>
      <span className={`absolute left-[1.1em] top-[1em] font-sans font-medium tracking-[0.22em] opacity-70 ${sizing.mark}`}>
        AUDIO
      </span>
      {track.heading.map((part, index) =>
        part.accent ? (
          <span key={index} className={`font-accent italic leading-[0.85] ${sizing.accent} ${style.accent}`}>
            {part.text}
          </span>
        ) : (
          <span key={index} className={`font-display uppercase leading-[0.92] ${sizing.plain}`}>
            {part.text}
          </span>
        ),
      )}
    </span>
  );
}
