"use client";

// The one place registration lives. When the church's events API is ready, the dialog below is
// replaced by the real sign-up, using the event's id; the pages and the dashboard stay as they are.

import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { pillClasses } from "@/components/ui/Button";
import { useDialog } from "@/components/ui/use-dialog";
import type { EventsLabels, Registration } from "@/content/types";
import { eventsUi } from "@/content/ui";
import { registerState } from "./register-state";

/**
 * Nothing, a quiet "Registration opens soon" tag, or a Register button, as the date's dashboard
 * setting says. `tone` matches the section behind it.
 */
export function RegisterButton({
  registration,
  labels,
  eventTitle,
  tone = "dark",
}: {
  registration: Registration;
  labels: Pick<EventsLabels, "register" | "registrationSoon">;
  eventTitle: string;
  /** "light" on a dark section, "dark" on a paper one. */
  tone?: "light" | "dark";
}) {
  const [open, setOpen] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  const close = useCallback(() => {
    returnFocus.current = true;
    setOpen(false);
  }, []);

  // Runs after the dialog has unmounted, so useDialog's focus guard is gone before focus moves.
  useEffect(() => {
    if (open || !returnFocus.current) return;
    returnFocus.current = false;
    buttonRef.current?.focus();
  }, [open]);

  const state = registerState(registration);
  if (state === "hidden") return null;
  if (state === "soon") {
    return (
      <p
        className={`inline-flex rounded-full border px-4 py-2 font-sans text-[0.7rem] font-medium uppercase tracking-[0.2em] ${
          tone === "light" ? "border-paper/30 text-paper/70" : "border-ink/25 text-ink/65"
        }`}
      >
        {labels.registrationSoon}
      </p>
    );
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={pillClasses(tone === "light" ? "solid-light" : "solid-dark")}
      >
        {labels.register}
        <span className="sr-only">: {eventTitle}</span>
      </button>
      {open && <RegisterNote eventTitle={eventTitle} onClose={close} />}
    </>
  );
}

/** Stands in for sign-up until the church's events API is connected. Esc, ✕ or the backdrop close it. */
function RegisterNote({ eventTitle, onClose }: { eventTitle: string; onClose(): void }) {
  const panelRef = useRef<HTMLDivElement>(null);
  const headingId = useId();
  useDialog(panelRef, onClose);

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end md:items-center md:justify-center">
      <div aria-hidden="true" onClick={onClose} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="relative w-full rounded-t-3xl bg-neutral-950 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-paper ring-1 ring-paper/10 md:w-[440px] md:rounded-3xl md:p-7"
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={headingId} className="font-display text-2xl uppercase leading-none text-balance">
            {eventTitle}
          </h2>
          <button
            type="button"
            aria-label={eventsUi.registerClose}
            onClick={onClose}
            className="-mr-2 -mt-2 flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ✕
            </span>
          </button>
        </div>
        <p className="mt-4 font-sans text-base text-paper/75">{eventsUi.registerNote}</p>
      </div>
    </div>,
    document.body,
  );
}
