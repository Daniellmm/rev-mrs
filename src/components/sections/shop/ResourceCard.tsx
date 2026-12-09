import Link from "next/link";
import { ItemCover } from "@/components/shop/ItemCover";
import { Price } from "@/components/shop/Price";
import type { ShopContent, ShopItem } from "@/content/types";
import { fromPrice } from "@/lib/shop";

/**
 * A course or series: square cover beside its text, or above it in a narrow column
 * (it is its own container, so it adapts wherever it's placed).
 */
export function ResourceCard({
  item,
  content,
  titleAs: Title = "h3",
}: {
  item: ShopItem;
  content: ShopContent;
  titleAs?: "h3" | "h4";
}) {
  const { price, from } = fromPrice(item.formats);
  return (
    <Link
      href={`/shop/${item.slug}`}
      className="group @container block h-full rounded-2xl border border-paper/10 p-4 transition-colors duration-300 hover:border-paper/30 md:p-5"
    >
      <div className="grid gap-5 @[28rem]:grid-cols-[minmax(0,0.42fr)_1fr] @[28rem]:items-center">
        <ItemCover item={item} author={content.coverAuthor} mark={content.kinds[item.kind].label} size="card" />
        <div>
          {item.meta && <p className="font-sans text-xs font-medium uppercase tracking-[0.25em] text-paper/60">{item.meta}</p>}
          <Title className="mt-3 font-display text-3xl uppercase leading-none text-balance md:text-4xl">{item.title}</Title>
          <p className="mt-3 font-sans text-sm text-paper/70">{item.blurb}</p>
          <Price price={price} from={from ? content.ui.from : undefined} className="mt-4 text-sm font-medium" />
        </div>
      </div>
    </Link>
  );
}
