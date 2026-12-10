import Link from "next/link";
import type { ImageAsset } from "@/content/types";
import { Photo } from "./Photo";

const SIZES = "(min-width: 1024px) 28vw, (min-width: 640px) 46vw, 78vw";

/**
 * Tall poster-style card (Tony Robbins events row reference). A `cutout` image, such as a book's
 * mockup on a transparent background, is shown whole and stands above the text on a dark card,
 * instead of filling the card behind it.
 */
export function PosterCard({
  href,
  tag,
  title,
  blurb,
  image,
  cutout = false,
  className = "",
}: {
  href: string;
  tag: string;
  title: string;
  blurb: string;
  image: ImageAsset;
  cutout?: boolean;
  className?: string;
}) {
  const text = (
    <>
      <p className="font-sans text-[0.65rem] font-semibold uppercase tracking-[0.3em] text-paper/70">{tag}</p>
      <h3 className="mt-2 font-display text-3xl uppercase leading-none text-paper text-balance break-words md:text-4xl">
        {title}
      </h3>
      <p className="mt-2 font-sans text-sm text-paper/75">{blurb}</p>
    </>
  );

  if (cutout) {
    return (
      <Link
        href={href}
        className={`group relative flex aspect-3/4 shrink-0 flex-col overflow-hidden rounded-sm bg-neutral-900 ${className}`}
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-3/4 bg-[radial-gradient(closest-side,rgba(228,22,32,0.28),transparent)]"
        />
        <div className="relative mx-[12%] mt-[10%] min-h-0 flex-1 transition-transform duration-700 ease-out group-hover:-translate-y-2">
          <Photo asset={image} fit="contain" sizes="(min-width: 1024px) 21vw, (min-width: 640px) 35vw, 60vw" />
        </div>
        <div className="relative p-5 md:p-6">{text}</div>
      </Link>
    );
  }

  return (
    <Link
      href={href}
      className={`group relative block aspect-[3/4] shrink-0 overflow-hidden rounded-sm bg-neutral-900 ${className}`}
    >
      <Photo asset={image} sizes={SIZES} className="transition-transform duration-700 ease-out group-hover:scale-105" />
      <div className="absolute inset-0 bg-gradient-to-t from-ink via-ink/30 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">{text}</div>
    </Link>
  );
}
