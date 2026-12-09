"use client";

import { useCallback, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { useDialog } from "@/components/ui/use-dialog";
import type { BuyOption, ShopContent, ShopItem, SiteSettings } from "@/content/types";
import { gsap, useGSAP } from "@/lib/gsap";
import { MOTION_OK } from "@/lib/motion";
import { buyLink, itemLabel, orderMessage } from "@/lib/shop";
import { FormatPicker } from "./FormatPicker";
import { BagIcon, ChatIcon, MailIcon } from "@/components/ui/icons";
import { ItemCover } from "./ItemCover";
import { Price } from "./Price";

const ICONS: Record<BuyOption["kind"], () => React.JSX.Element> = { store: BagIcon, whatsapp: ChatIcon, email: MailIcon };
const PHONE = "(max-width: 767px)";

/**
 * "Where to buy": a bottom sheet on phones and a centred panel from `md`. It lists the ways to buy
 * the chosen format. Esc, ✕ or a click on the backdrop closes it; the opener returns focus.
 */
export function WhereToBuySheet({
  item,
  content,
  contact,
  formatId,
  onFormatChange,
  onClose,
}: {
  item: ShopItem;
  content: ShopContent;
  contact: SiteSettings["contact"];
  formatId: string;
  onFormatChange(id: string): void;
  onClose(): void;
}) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closing = useRef(false);
  const headingId = useId();
  const { ui } = content;
  const words = content.kinds[item.kind];
  const format = item.formats.find((candidate) => candidate.id === formatId) ?? item.formats[0];
  const order = {
    message: orderMessage(item, format, words.verb),
    subject: `${ui.orderSubject}: ${item.title} (${format.label})`,
  };

  /** Plays the exit (none under reduced motion), then unmounts. */
  const close = useCallback(() => {
    if (closing.current) return;
    const panel = panelRef.current;
    if (!panel || !window.matchMedia(MOTION_OK).matches) {
      onClose();
      return;
    }
    closing.current = true;
    const exit = window.matchMedia(PHONE).matches ? { yPercent: 100 } : { scale: 0.96, opacity: 0 };
    gsap.to(backdropRef.current, { opacity: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(panel, { ...exit, duration: 0.3, ease: "power2.in", onComplete: onClose });
  }, [onClose]);

  useDialog(panelRef, close);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_OK, () => {
        gsap.from(backdropRef.current, { opacity: 0, duration: 0.35, ease: "power2.out" });
      });
      mm.add(`${MOTION_OK} and ${PHONE}`, () => {
        gsap.from(panelRef.current, { yPercent: 100, duration: 0.35, ease: "power3.out" });
      });
      mm.add(`${MOTION_OK} and (min-width: 768px)`, () => {
        gsap.from(panelRef.current, { scale: 0.96, opacity: 0, duration: 0.35, ease: "power3.out" });
      });
    },
    { scope: overlayRef },
  );

  return createPortal(
    <div ref={overlayRef} className="fixed inset-0 z-[80] flex items-end md:items-center md:justify-center">
      <div ref={backdropRef} aria-hidden="true" onClick={close} className="absolute inset-0 bg-ink/70 backdrop-blur-sm" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        data-lenis-prevent
        className="relative max-h-[85svh] w-full overflow-y-auto overscroll-contain rounded-t-3xl bg-neutral-950 px-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] pt-5 text-paper ring-1 ring-paper/10 md:w-[480px] md:rounded-3xl md:p-7"
      >
        <div className="flex items-center justify-between gap-4">
          <h2 id={headingId} className="font-sans text-xs font-semibold uppercase tracking-[0.3em] text-paper/70">
            {ui.sheetTitle}
          </h2>
          <button
            type="button"
            aria-label={ui.close}
            onClick={close}
            className="flex h-10 w-10 items-center justify-center rounded-full text-paper/70 transition-colors hover:bg-paper/10 hover:text-paper"
          >
            <span aria-hidden="true" className="text-xl leading-none">
              ✕
            </span>
          </button>
        </div>

        <div className="mt-5 flex items-center gap-4">
          <ItemCover
            item={item}
            author={content.coverAuthor}
            mark={item.kind === "book" ? undefined : words.label}
            size="thumb"
            className="w-16 shrink-0"
          />
          <div className="min-w-0">
            <p className="font-sans text-[0.65rem] font-medium uppercase tracking-[0.28em] text-paper/60">
              {itemLabel(item, words.label)}
            </p>
            <p className="mt-1 font-display text-2xl uppercase leading-none text-balance">{item.title}</p>
          </div>
        </div>

        <div className="mt-6">
          <FormatPicker
            formats={item.formats}
            value={format.id}
            onChange={onFormatChange}
            legend={ui.format}
            name={`sheet-${item.slug}`}
          />
          <Price price={format.price} className="mt-4 text-lg font-medium" />
        </div>

        <ul className="mt-6 divide-y divide-paper/10 border-y border-paper/10">
          {format.buy.map((option) => {
            const link = buyLink(option, order, contact);
            const Icon = ICONS[option.kind];
            return (
              <li key={`${option.kind}-${option.label}`}>
                <a
                  href={link.href}
                  {...(link.newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  onClick={link.placeholder ? (event) => event.preventDefault() : undefined}
                  className="group flex items-center gap-4 py-4"
                >
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-paper/10 transition-colors group-hover:bg-paper group-hover:text-ink">
                    <Icon />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-sans text-base font-semibold">{option.label}</span>
                    {option.detail && <span className="block font-sans text-sm text-paper/60">{option.detail}</span>}
                  </span>
                  <span aria-hidden="true" className="text-lg text-paper/50 transition-colors group-hover:text-paper">
                    {link.newTab ? "↗" : "→"}
                  </span>
                  {link.newTab && <span className="sr-only"> (opens in a new tab)</span>}
                </a>
              </li>
            );
          })}
        </ul>

        {content.notice && <p className="mt-5 font-sans text-xs text-paper/50">{content.notice}</p>}
      </div>
    </div>,
    document.body,
  );
}
