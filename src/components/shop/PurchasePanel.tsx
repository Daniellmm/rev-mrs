"use client";

import { useState } from "react";
import type { ShopContent, ShopItem, SiteSettings } from "@/content/types";
import { BuyButton } from "./BuyButton";
import { FormatPicker } from "./FormatPicker";
import { Price } from "./Price";

/** Item page: format picker, price and note, and Buy. The page and the sheet share one choice. */
export function PurchasePanel({
  item,
  content,
  contact,
}: {
  item: ShopItem;
  content: ShopContent;
  contact: SiteSettings["contact"];
}) {
  const [formatId, setFormatId] = useState(item.formats[0].id);
  const format = item.formats.find((candidate) => candidate.id === formatId) ?? item.formats[0];
  return (
    <div className="mt-10">
      <FormatPicker
        formats={item.formats}
        value={format.id}
        onChange={setFormatId}
        legend={content.ui.format}
        name={`format-${item.slug}`}
      />
      <Price price={format.price} className="mt-6 text-2xl font-medium" />
      {format.note && <p className="mt-2 font-sans text-sm text-paper/60">{format.note}</p>}
      <BuyButton
        item={item}
        content={content}
        contact={contact}
        formatId={format.id}
        onFormatChange={setFormatId}
        className="mt-8"
      />
    </div>
  );
}
