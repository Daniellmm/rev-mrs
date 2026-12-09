"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { pillClasses } from "@/components/ui/Button";
import type { ShopContent, ShopItem, SiteSettings } from "@/content/types";
import { WhereToBuySheet } from "./WhereToBuySheet";

/**
 * Opens the "Where to buy" sheet. Controlled when `formatId` is given (the item page shares its
 * choice with the sheet); otherwise it keeps its own, starting at the first format.
 */
export function BuyButton({
  item,
  content,
  contact,
  formatId,
  onFormatChange,
  className = "",
}: {
  item: ShopItem;
  content: ShopContent;
  contact: SiteSettings["contact"];
  formatId?: string;
  onFormatChange?(id: string): void;
  className?: string;
}) {
  const [open, setOpen] = useState(false);
  const [ownFormat, setOwnFormat] = useState(item.formats[0].id);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);

  const close = useCallback(() => {
    returnFocus.current = true;
    setOpen(false);
  }, []);

  // Runs after the sheet has unmounted, so useDialog's focus guard is gone before focus moves.
  useEffect(() => {
    if (open || !returnFocus.current) return;
    returnFocus.current = false;
    buttonRef.current?.focus();
  }, [open]);

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        onClick={() => setOpen(true)}
        className={`${pillClasses("solid-light")} ${className}`}
      >
        {content.ui.buy}
      </button>
      {open && (
        <WhereToBuySheet
          item={item}
          content={content}
          contact={contact}
          formatId={formatId ?? ownFormat}
          onFormatChange={onFormatChange ?? setOwnFormat}
          onClose={close}
        />
      )}
    </>
  );
}
