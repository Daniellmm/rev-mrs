import { COVER_STYLES } from "@/components/ui/cover-styles";
import { Photo } from "@/components/ui/Photo";
import type { CoverStyle, ShopItem } from "@/content/types";

type Size = "hero" | "card" | "thumb";

/** Spine colours: a darker shade of each palette's front. */
const SPINE: Record<CoverStyle, string> = {
  ember: "bg-[#3d070a] text-paper",
  paper: "bg-neutral-300 text-ink",
  graphite: "bg-neutral-950 text-paper",
  flare: "bg-[#250406] text-paper",
  linen: "bg-[#bdb5a8] text-ink",
};

const PHOTO_SIZES: Record<Size, string> = {
  hero: "(min-width: 1024px) 28vw, 62vw",
  card: "(min-width: 768px) 24vw, 40vw",
  thumb: "64px",
};

/** Resting angle of the 3D element, and what it does inside a hovered `group` card. */
function motionClasses(size: Size, isBook: boolean): string {
  if (size === "hero") return isBook ? "rotate-y-24 rotate-x-4" : "rotate-y-12 rotate-x-4";
  if (size === "thumb") return "";
  const turn = isBook ? "motion-safe:group-hover:rotate-y-18" : "";
  return `motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-out group-hover:-translate-y-1.5 ${turn}`;
}

/**
 * A designed cover, drawn in HTML and CSS. Books are 2:3 with a spine and page edges in CSS 3D;
 * courses and series are square. With `image`, the artwork fills the front face. Decorative: the
 * title is always in the text beside it.
 *
 * The side faces sit just outside the cover (`right-full` / `left-full`) and turn ±90° about the
 * edge they share with it, so their depth can be a percentage of the cover's width.
 *
 * `hero` sets no perspective: it sits inside `CoverTilt`, which provides it.
 */
export function ItemCover({
  item,
  author,
  mark,
  size,
  className = "",
}: {
  item: Pick<ShopItem, "kind" | "heading" | "cover" | "image">;
  author: string;
  /** "COURSE" or "SERIES", on square covers. */
  mark?: string;
  size: Size;
  className?: string;
}) {
  const isBook = item.kind === "book";
  const style = COVER_STYLES[item.cover];
  const depth = isBook && size !== "thumb";
  const radius = isBook ? "rounded-[3px]" : size === "thumb" ? "rounded-md" : "rounded-xl";
  const title = item.heading.map((part) => part.text).join("");

  return (
    <span
      aria-hidden="true"
      className={`block [transform-style:preserve-3d] ${size === "hero" ? "" : "[perspective:1600px]"} ${className}`}
    >
      <span
        data-cover-3d
        className={`relative block w-full [transform-style:preserve-3d] ${isBook ? "aspect-[2/3]" : "aspect-square"} ${motionClasses(size, isBook)}`}
      >
        <span
          data-cover-front
          className={`@container absolute inset-0 overflow-hidden ${radius} ${style.box} ${
            size === "thumb" ? "" : "shadow-[0_28px_50px_-20px_rgba(0,0,0,0.6)]"
          }`}
        >
          {item.image ? (
            <Photo asset={item.image} sizes={PHOTO_SIZES[size]} />
          ) : (
            <span className="flex h-full flex-col p-[8cqw]">
              <span className="flex items-baseline justify-between gap-[3cqw] font-sans text-[4.2cqw] font-medium uppercase leading-none tracking-[0.28em] opacity-80">
                {mark && <span>{mark}</span>}
                <span className={mark ? "text-right" : ""}>{author}</span>
              </span>
              <span className="mt-[4cqw] block h-px w-full bg-current opacity-30" />
              <span className="mt-auto block text-balance break-words">
                {item.heading.map((part, index) =>
                  part.accent ? (
                    <span key={index} className={`font-accent text-[15cqw] italic leading-[0.85] ${style.accent}`}>
                      {part.text}
                    </span>
                  ) : (
                    <span key={index} className="font-display text-[13cqw] uppercase leading-[0.92]">
                      {part.text}
                    </span>
                  ),
                )}
              </span>
            </span>
          )}
          {/* A soft sheen along the spine edge, as on a printed cover. */}
          {isBook && (
            <span className="pointer-events-none absolute inset-y-0 left-0 w-[6%] bg-gradient-to-r from-black/25 via-white/10 to-transparent" />
          )}
        </span>

        {depth && (
          <>
            <span
              className={`@container absolute inset-y-0 right-full flex w-[8%] origin-right -rotate-y-90 items-center justify-center overflow-hidden ${SPINE[item.cover]}`}
            >
              <span className="whitespace-nowrap font-display text-[58cqw] uppercase leading-none [writing-mode:vertical-rl]">
                {author} · {title}
              </span>
            </span>
            <span className="absolute left-full top-[1.5%] h-[97%] w-[8%] origin-left rotate-y-90 bg-[repeating-linear-gradient(90deg,var(--color-neutral-200)_0_1px,var(--color-neutral-300)_1px_2px)]" />
          </>
        )}
      </span>
    </span>
  );
}
