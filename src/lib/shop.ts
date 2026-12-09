import type { BuyOption, ItemFormat, Price, ShopItem, ShopItemKind, SiteSettings } from "@/content/types";

const NAIRA = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
const DOLLARS = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const WHOLE_DOLLARS = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 0 });

/** Both prices for display; the caller joins them (see `Price`). */
export function formatPrice(price: Price): { naira: string; dollars: string } {
  const dollars = Number.isInteger(price.usd) ? WHOLE_DOLLARS : DOLLARS;
  return { naira: `₦${NAIRA.format(price.ngn)}`, dollars: dollars.format(price.usd) };
}

/** The cheapest format's price (by naira; the first wins a tie), and whether to say "from". */
export function fromPrice(formats: ItemFormat[]): { price: Price; from: boolean } {
  const cheapest = formats.reduce((best, format) => (format.price.ngn < best.price.ngn ? format : best));
  return { price: cheapest.price, from: formats.length > 1 };
}

/** "BOOK · 2024", "COURSE · 8 WEEKS · ONLINE". `lead` is the kind's label, or the featured label. */
export function itemLabel(item: Pick<ShopItem, "kind" | "year" | "meta">, lead: string): string {
  const detail = item.kind === "book" ? String(item.year) : item.meta;
  return (detail ? `${lead} · ${detail}` : lead).toUpperCase();
}

export function titleCount(n: number, words: { one: string; other: string }): string {
  return `${n} ${n === 1 ? words.one : words.other}`;
}

export function itemsOfKind(items: ShopItem[], kind: ShopItemKind): ShopItem[] {
  return items.filter((item) => item.kind === kind);
}

export function booksNewestFirst(items: ShopItem[]): ShopItem[] {
  return itemsOfKind(items, "book").sort((a, b) => b.year - a.year);
}

/** The order the shop page shows them in: books newest first, then courses, then series. */
export function sectionOrder(items: ShopItem[]): ShopItem[] {
  return [...booksNewestFirst(items), ...itemsOfKind(items, "course"), ...itemsOfKind(items, "series")];
}

/** Other items for "More from Rev. Stella": the same kind first, then the rest, in section order. */
export function relatedItems(items: ShopItem[], item: ShopItem, count = 3): ShopItem[] {
  const others = sectionOrder(items).filter((other) => other.slug !== item.slug);
  const sameKind = others.filter((other) => other.kind === item.kind);
  const rest = others.filter((other) => other.kind !== item.kind);
  return [...sameKind, ...rest].slice(0, count);
}

export function orderMessage(item: Pick<ShopItem, "title">, format: Pick<ItemFormat, "label">, verb: string): string {
  return `Hello, I'd like to ${verb} ${item.title} (${format.label}).`;
}

export function whatsappHref(phone: string, message: string): string {
  return `https://wa.me/${phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function emailHref(email: string, subject: string, body?: string): string {
  const query = `subject=${encodeURIComponent(subject)}${body ? `&body=${encodeURIComponent(body)}` : ""}`;
  return `mailto:${email}?${query}`;
}

/**
 * Where a buy option goes. Stores and WhatsApp open in a new tab, except a placeholder `#`
 * store link: a new tab would only be a second copy of the page, and following it in place would
 * scroll the page behind the sheet to the top. `placeholder` tells the sheet to cancel the click.
 */
export function buyLink(
  option: BuyOption,
  order: { message: string; subject: string },
  contact: SiteSettings["contact"],
): { href: string; newTab: boolean; placeholder: boolean } {
  switch (option.kind) {
    case "store": {
      const placeholder = option.href === "#";
      return { href: option.href, newTab: !placeholder, placeholder };
    }
    case "whatsapp":
      return { href: whatsappHref(contact.phone, order.message), newTab: true, placeholder: false };
    case "email":
      return { href: emailHref(contact.email, order.subject, order.message), newTab: false, placeholder: false };
  }
}
