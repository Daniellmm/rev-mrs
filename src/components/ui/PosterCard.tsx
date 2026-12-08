import Link from "next/link";
import type { ImageAsset } from "@/content/types";
import { BwImage } from "./BwImage";

/** Tall poster-style card (Tony Robbins events row reference). */
export function PosterCard({
  href,
  tag,
  title,
  blurb,
  image,
  className = "",
}: {
  href: string;
  tag: string;
  title: string;
  blurb: string;
  image: ImageAsset;
  className?: string;
}) {
  return (
    <Link
      href={href}
      className={`group relative block aspect-[3/4] shrink-0 overflow-hidden rounded-sm bg-neutral-900 ${className}`}
    >
      <BwImage
        asset={image}
        sizes="(min-width: 1024px) 28vw, (min-width: 640px) 46vw, 78vw"
        className="transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
        <p className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-paper/70">{tag}</p>
        <h3 className="mt-2 font-display text-3xl uppercase leading-none text-paper text-balance break-words md:text-4xl">
          {title}
        </h3>
        <p className="mt-2 font-sans text-sm text-paper/75">{blurb}</p>
      </div>
    </Link>
  );
}
