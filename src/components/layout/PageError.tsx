"use client";

import { Container } from "@/components/ui/Container";
import { pillClasses } from "@/components/ui/Button";
import { pageErrorUi } from "@/content/ui";
import { LivePreviewRefresh } from "./LivePreviewRefresh";

/**
 * What shows when a page can't be built (live preview spec §3.2). In the dashboard's Live Preview
 * that means a draft is missing something, so it says what to do and tries again after every
 * save. Visitors get a plain message and a Try again button. Until the page knows which it is
 * (`framed` is null) it shows nothing, so neither message can flash in the wrong place.
 */
export function PageError({ framed, retry }: { framed: boolean | null; retry: () => void }) {
  if (framed === null) return null;
  return (
    <section className="flex min-h-[90svh] items-center bg-ink pb-20 pt-32 text-paper">
      <Container>
        {framed ? (
          <>
            <p role="status" className="max-w-2xl font-display text-display-md leading-tight">
              {pageErrorUi.dashboard}
            </p>
            <LivePreviewRefresh refresh={retry} />
          </>
        ) : (
          <>
            <h1 className="font-display text-display-md leading-none">{pageErrorUi.heading}</h1>
            <p className="mt-6 max-w-md font-sans text-lg text-paper/70">{pageErrorUi.text}</p>
            <button type="button" onClick={retry} className={`${pillClasses("solid-light")} mt-10`}>
              {pageErrorUi.retry}
            </button>
          </>
        )}
      </Container>
    </section>
  );
}
