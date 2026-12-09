import type { Price as PriceValue } from "@/content/types";
import { formatPrice } from "@/lib/shop";

/** "from ₦4,000 · $7.99", read aloud as "from ₦4,000 or $7.99". */
export function Price({ price, from, className = "" }: { price: PriceValue; from?: string; className?: string }) {
  const { naira, dollars } = formatPrice(price);
  return (
    <p className={`font-sans tabular-nums ${className}`}>
      {from && <span>{from} </span>}
      <span>{naira}</span>
      <span aria-hidden="true"> · </span>
      <span className="sr-only"> or </span>
      <span>{dollars}</span>
    </p>
  );
}
