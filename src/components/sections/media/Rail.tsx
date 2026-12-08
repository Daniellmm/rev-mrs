"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { Container } from "@/components/ui/Container";
import { MOTION_OK } from "@/lib/motion";

/** Lines the first card up with `Container`'s content edge at every width. */
const EDGE =
  "px-[max(1.25rem,calc((100vw_-_1440px)/2_+_1.25rem))] scroll-px-[max(1.25rem,calc((100vw_-_1440px)/2_+_1.25rem))] md:px-[max(2.5rem,calc((100vw_-_1440px)/2_+_2.5rem))] md:scroll-px-[max(2.5rem,calc((100vw_-_1440px)/2_+_2.5rem))]";

const ARROW =
  "absolute top-1/2 z-10 hidden h-12 w-12 -translate-y-1/2 items-center justify-center rounded-full border border-paper/20 bg-ink/55 text-paper opacity-0 backdrop-blur-md transition-opacity duration-300 hover:bg-ink/75 focus-visible:opacity-100 group-hover/rail:opacity-100 disabled:pointer-events-none disabled:!opacity-0 [@media(hover:hover)]:flex";

/** A titled row of cards that scrolls sideways, with edge arrows for mouse and keyboard users. */
export function Rail({
  id,
  title,
  action,
  children,
}: {
  id: string;
  title: string;
  action?: { label: string; href: string };
  children: ReactNode;
}) {
  const listRef = useRef<HTMLUListElement>(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);
  const headingId = `${id}-heading`;

  const measure = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    setAtStart(list.scrollLeft <= 4);
    setAtEnd(list.scrollLeft + list.clientWidth >= list.scrollWidth - 4);
  }, []);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    measure();
    list.addEventListener("scroll", measure, { passive: true });
    const observer = new ResizeObserver(measure);
    observer.observe(list);
    return () => {
      list.removeEventListener("scroll", measure);
      observer.disconnect();
    };
  }, [measure]);

  const scrollBy = (direction: 1 | -1) => {
    const list = listRef.current;
    if (!list) return;
    const smooth = window.matchMedia(MOTION_OK).matches;
    list.scrollBy({ left: direction * list.clientWidth * 0.8, behavior: smooth ? "smooth" : "auto" });
  };

  return (
    <Reveal className="relative">
      <section aria-labelledby={headingId}>
        <Container className="flex items-baseline justify-between gap-6">
          <h2 id={headingId} className="font-sans text-[22px] font-semibold tracking-tight text-paper">
            {title}
          </h2>
          {action && (
            <a
              href={action.href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-sm font-medium text-paper/60 transition-colors hover:text-paper"
            >
              {action.label} <span aria-hidden="true">↗</span>
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          )}
        </Container>
        <div className="group/rail relative mt-4">
          <button
            type="button"
            aria-label={`Scroll ${title} left`}
            disabled={atStart}
            onClick={() => scrollBy(-1)}
            className={`${ARROW} left-3 md:left-6`}
          >
            <span aria-hidden="true" className="text-xl leading-none">‹</span>
          </button>
          <ul
            ref={listRef}
            className={`flex snap-x snap-mandatory gap-4 overflow-x-auto pb-2 pt-1 scrollbar-none [&::-webkit-scrollbar]:hidden ${EDGE}`}
          >
            {children}
          </ul>
          <button
            type="button"
            aria-label={`Scroll ${title} right`}
            disabled={atEnd}
            onClick={() => scrollBy(1)}
            className={`${ARROW} right-3 md:right-6`}
          >
            <span aria-hidden="true" className="text-xl leading-none">›</span>
          </button>
        </div>
      </section>
    </Reveal>
  );
}
