"use client";

import { useId, useState, type KeyboardEvent } from "react";
import type { AboutContent } from "@/content/types";
import { Reveal } from "@/components/motion/Reveal";
import { AccentHeading } from "@/components/ui/AccentHeading";
import { Photo } from "@/components/ui/Photo";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionLabel } from "@/components/ui/SectionLabel";
import { formatCounter, wrapIndex } from "@/lib/carousel";

/**
 * One book at a time, moved by the previous/next buttons or the arrow keys.
 * No autoplay. Slides are stacked in one grid cell so the fade needs no layout
 * shift; the fade itself is CSS under `motion-safe` (the same query as MOTION_OK).
 */
export function BooksSlider({ books }: { books: AboutContent["books"] }) {
  const [active, setActive] = useState(0);
  const slidesId = useId();
  const total = books.items.length;
  if (total === 0) return null;

  const go = (step: number) => setActive((current) => wrapIndex(current + step, total));

  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      go(-1);
    } else if (event.key === "ArrowRight") {
      event.preventDefault();
      go(1);
    }
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Books and ministries"
      onKeyDown={onKeyDown}
      className="bg-ink py-24 text-paper md:py-36"
    >
      <Container>
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div>
            <SectionLabel>{books.label}</SectionLabel>
            <AccentHeading parts={books.heading} className="mt-6 text-display-md" />
          </div>
          <p aria-hidden="true" className="font-display text-3xl tabular-nums md:text-4xl">
            {formatCounter(active, total)}
          </p>
        </div>

        <div id={slidesId} aria-live="polite" className="mt-14 grid md:mt-20">
          {books.items.map((book, index) => {
            const isActive = index === active;
            return (
              <div
                key={book.id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${index + 1} of ${total}`}
                aria-hidden={!isActive}
                inert={!isActive}
                className={`col-start-1 row-start-1 grid items-center gap-10 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] md:gap-16 motion-safe:transition-[opacity,visibility] motion-safe:duration-500 ${
                  isActive ? "visible opacity-100" : "invisible opacity-0"
                }`}
              >
                {/* The book's 3D mockup on a transparent background, shown whole. */}
                <div className="relative aspect-4/3 w-full max-w-md md:aspect-4/5">
                  <Photo asset={book.image} fit="contain" sizes="(min-width: 768px) 35vw, 90vw" />
                </div>
                <div>
                  <p className="font-sans text-xs font-semibold uppercase tracking-[0.3em] text-paper/60">{book.year}</p>
                  <h3 className="mt-4 font-display text-display-md uppercase text-balance">{book.title}</h3>
                  <p className="mt-6 max-w-md font-accent text-2xl italic text-paper/80 md:text-3xl">{book.blurb}</p>
                </div>
              </div>
            );
          })}
        </div>

        <Reveal className="mt-14 flex flex-wrap items-center justify-between gap-6 border-t border-paper/15 pt-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              aria-label="Previous book"
              aria-controls={slidesId}
              onClick={() => go(-1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-paper/40 transition-colors hover:bg-paper hover:text-ink"
            >
              <span aria-hidden="true">←</span>
            </button>
            <button
              type="button"
              aria-label="Next book"
              aria-controls={slidesId}
              onClick={() => go(1)}
              className="flex h-12 w-12 items-center justify-center rounded-full border border-paper/40 transition-colors hover:bg-paper hover:text-ink"
            >
              <span aria-hidden="true">→</span>
            </button>
          </div>
          <Button href={`/shop/${books.items[active].id}`} variant="outline-light">
            View in shop
          </Button>
        </Reveal>
      </Container>
    </section>
  );
}
