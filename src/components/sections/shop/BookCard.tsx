import Link from "next/link";
import { ItemCover } from "@/components/shop/ItemCover";
import { Price } from "@/components/shop/Price";
import type { ShopContent, ShopItem } from "@/content/types";
import { fromPrice } from "@/lib/shop";

/** A book standing on a tile; on hover it lifts and turns to show its spine. */
export function BookCard({ item, content, tone = "light" }: { item: ShopItem; content: ShopContent; tone?: "light" | "dark" }) {
  const { price, from } = fromPrice(item.formats);
  return (
    <Link href={`/shop/${item.slug}`} className="group block">
      <span
        className={`flex items-center justify-center rounded-2xl px-[17%] py-[13%] transition-colors duration-500 ${
          tone === "light" ? "bg-neutral-200/70 group-hover:bg-neutral-200" : "bg-neutral-900 group-hover:bg-neutral-800/80"
        }`}
      >
        <ItemCover item={item} author={content.coverAuthor} size="card" className="w-full" />
      </span>
      <h3 className="mt-5 font-sans text-base font-semibold leading-snug md:text-lg">{item.title}</h3>
      <p className="mt-1 font-sans text-sm opacity-60">{item.formats.map((format) => format.label).join(" · ")}</p>
      <Price price={price} from={from ? content.ui.from : undefined} className="mt-2 text-sm font-medium" />
    </Link>
  );
}
