"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useSmoothScroll } from "@/components/motion/SmoothScroll";
import type { NavItem } from "@/content/types";
import { gsap } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Full-screen menu below `md`. Rendered in a portal so the navbar's slide
 * transform can't trap the fixed overlay inside the header box.
 */
export function MobileMenu({ nav, give }: { nav: NavItem[]; give: NavItem }) {
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const dialogId = useId();
  const lenis = useSmoothScroll();

  const close = useCallback(() => {
    setOpen(false);
    triggerRef.current?.focus();
  }, []);

  useEffect(() => {
    if (!open) return;
    const dialog = dialogRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    lenis?.stop();
    dialog?.querySelector<HTMLElement>(FOCUSABLE)?.focus();

    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      gsap.from(dialog?.querySelectorAll("[data-menu-link]") ?? [], {
        yPercent: 100,
        duration: 0.7,
        stagger: 0.06,
        ease: "power4.out",
      });
    });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        close();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      lenis?.start();
      mm.revert();
    };
  }, [open, close, lenis]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls={dialogId}
        onClick={() => setOpen(true)}
        className="font-sans text-xs font-semibold uppercase tracking-[0.3em]"
      >
        Menu
      </button>

      {open &&
        createPortal(
          <div
            ref={dialogRef}
            id={dialogId}
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            className="fixed inset-0 z-[70] flex flex-col bg-ink px-5 pb-10 pt-5 text-paper"
          >
            <div className="flex justify-end">
              <button
                type="button"
                onClick={close}
                className="font-sans text-xs font-semibold uppercase tracking-[0.3em]"
              >
                Close
              </button>
            </div>
            <nav aria-label="Mobile" className="mt-10 flex flex-1 flex-col justify-center">
              <ul className="space-y-2">
                {nav.map((item) => (
                  <li key={item.href} className="overflow-hidden">
                    <Link
                      href={item.href}
                      onClick={() => setOpen(false)}
                      data-menu-link=""
                      className="block font-display text-6xl uppercase leading-[1.05]"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
            <a
              href={give.href}
              className="mt-10 inline-flex w-fit items-center rounded-full bg-paper px-8 py-4 font-sans text-sm font-semibold text-ink"
            >
              {give.label}
            </a>
          </div>,
          document.body,
        )}
    </>
  );
}
