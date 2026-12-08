import type { AudioMessage, CoverStyle } from "@/content/types";

/** The five cover designs from the approved mockup: background, text colour, accent colour. */
const STYLES: Record<CoverStyle, { box: string; accent: string }> = {
  ember: {
    box: "bg-[radial-gradient(circle_at_75%_15%,#e41620_0%,#6d0b10_30%,#140405_70%)] text-paper",
    accent: "text-paper",
  },
  paper: { box: "bg-paper text-ink", accent: "text-accent" },
  graphite: {
    box: "bg-[linear-gradient(160deg,#2a2a2a,#0a0a0a)] text-paper ring-1 ring-inset ring-paper/10",
    accent: "text-accent",
  },
  flare: {
    box: "bg-[radial-gradient(circle_at_20%_90%,#e41620_0%,#3b0609_35%,#0a0a0a_70%)] text-paper",
    accent: "text-paper",
  },
  linen: { box: "bg-[linear-gradient(200deg,#f2efe9,#d9d4cb)] text-ink", accent: "text-accent" },
};

const SIZES = {
  card: { box: "w-full rounded-md p-4", mark: "text-[10px]", plain: "text-2xl", accent: "text-[1.9rem]" },
  hero: { box: "w-full rounded-2xl p-7", mark: "text-xs", plain: "text-4xl", accent: "text-[2.9rem]" },
  art: { box: "h-[46px] w-[46px] shrink-0 rounded-lg", mark: "", plain: "", accent: "" },
} as const;

/** A typographic cover for an audio message (Drive files have no artwork). Decorative. */
export function AudioCover({ track, size = "card" }: { track: AudioMessage; size?: keyof typeof SIZES }) {
  const style = STYLES[track.cover];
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
