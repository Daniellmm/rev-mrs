import { describe, expect, it } from "vitest";
import type { ItemFormat, ShopItem } from "@/content/types";
import {
  booksNewestFirst,
  buyLink,
  emailHref,
  formatPrice,
  fromPrice,
  itemLabel,
  itemsOfKind,
  orderMessage,
  relatedItems,
  sectionOrder,
  titleCount,
  whatsappHref,
} from "./shop";

function make(partial: Partial<ShopItem> & Pick<ShopItem, "slug" | "kind" | "year">): ShopItem {
  return {
    title: partial.slug,
    heading: [{ text: partial.slug, accent: true }],
    blurb: "",
    cover: "paper",
    formats: [fmt(1000, 2)],
    description: [],
    details: [],
    ...partial,
  };
}

function fmt(ngn: number, usd: number, id = `f${ngn}`): ItemFormat {
  return { id, label: id, price: { ngn, usd }, buy: [] };
}

// Content order: books 2010, 2024, 2018, then course c1, series s1, course c2.
const b2010 = make({ slug: "b2010", kind: "book", year: 2010 });
const b2024 = make({ slug: "b2024", kind: "book", year: 2024 });
const b2018 = make({ slug: "b2018", kind: "book", year: 2018 });
const c1 = make({ slug: "c1", kind: "course", year: 2025 });
const s1 = make({ slug: "s1", kind: "series", year: 2025 });
const c2 = make({ slug: "c2", kind: "course", year: 2026 });
const items = [b2010, b2024, b2018, c1, s1, c2];

describe("formatPrice", () => {
  it("formats naira with separators and dollars with cents", () =>
    expect(formatPrice({ ngn: 7500, usd: 14.99 })).toEqual({ naira: "₦7,500", dollars: "$14.99" }));
  it("drops the cents on whole dollars", () =>
    expect(formatPrice({ ngn: 45000, usd: 49 })).toEqual({ naira: "₦45,000", dollars: "$49" }));
  it("pads a single decimal digit", () =>
    expect(formatPrice({ ngn: 500, usd: 9.5 })).toEqual({ naira: "₦500", dollars: "$9.50" }));
  it("separates large amounts", () =>
    expect(formatPrice({ ngn: 1250000, usd: 1200 })).toEqual({ naira: "₦1,250,000", dollars: "$1,200" }));
});

describe("fromPrice", () => {
  it("picks the cheapest format by naira and says 'from' when there are several", () =>
    expect(fromPrice([fmt(7500, 14.99), fmt(4000, 7.99), fmt(6000, 11.99)])).toEqual({
      price: { ngn: 4000, usd: 7.99 },
      from: true,
    }));
  it("keeps the first of equally cheap formats", () =>
    expect(fromPrice([fmt(3500, 6.99, "a"), fmt(3500, 5.99, "b")]).price).toEqual({ ngn: 3500, usd: 6.99 }));
  it("has no 'from' with one format", () =>
    expect(fromPrice([fmt(45000, 49)])).toEqual({ price: { ngn: 45000, usd: 49 }, from: false }));
});

describe("itemLabel", () => {
  it("labels a book with its year", () => expect(itemLabel({ kind: "book", year: 2024 }, "Book")).toBe("BOOK · 2024"));
  it("takes a lead in place of the type", () =>
    expect(itemLabel({ kind: "book", year: 2024 }, "New release")).toBe("NEW RELEASE · 2024"));
  it("labels courses and series with their meta", () =>
    expect(itemLabel({ kind: "course", year: 2025, meta: "8 weeks · Online" }, "Course")).toBe("COURSE · 8 WEEKS · ONLINE"));
  it("is just the lead when a course or series has no meta", () =>
    expect(itemLabel({ kind: "series", year: 2025 }, "Series")).toBe("SERIES"));
});

describe("titleCount", () => {
  const words = { one: "title", other: "titles" };
  it("uses the plural", () => expect(titleCount(5, words)).toBe("5 titles"));
  it("uses the singular for one", () => expect(titleCount(1, words)).toBe("1 title"));
});

describe("ordering", () => {
  it("sorts books newest first", () => expect(booksNewestFirst(items).map((i) => i.year)).toEqual([2024, 2018, 2010]));
  it("keeps content order within a kind", () =>
    expect(itemsOfKind(items, "course").map((i) => i.slug)).toEqual(["c1", "c2"]));
  it("orders sections as books, courses, series", () =>
    expect(sectionOrder(items).map((i) => i.slug)).toEqual(["b2024", "b2018", "b2010", "c1", "c2", "s1"]));
});

describe("relatedItems", () => {
  it("puts the same kind first, then the rest, never the item itself", () =>
    expect(relatedItems(items, b2018).map((i) => i.slug)).toEqual(["b2024", "b2010", "c1"]));
  it("fills with other kinds in section order", () =>
    expect(relatedItems(items, c1).map((i) => i.slug)).toEqual(["c2", "b2024", "b2018"]));
  it("returns every other item when asked for more than there are", () =>
    expect(relatedItems(items, s1, 10)).toHaveLength(5));
  it("returns nothing for a catalogue of one", () => expect(relatedItems([b2018], b2018)).toEqual([]));
});

describe("order links", () => {
  it("writes the order message", () =>
    expect(orderMessage({ title: "Arise & Shine" }, { label: "Paperback" }, "order")).toBe(
      "Hello, I'd like to order Arise & Shine (Paperback).",
    ));
  it("uses the kind's verb", () =>
    expect(orderMessage({ title: "School of Prayer" }, { label: "Online course" }, "sign up for")).toBe(
      "Hello, I'd like to sign up for School of Prayer (Online course).",
    ));
  it("builds a WhatsApp link from the digits of the phone number", () =>
    expect(whatsappHref("+234 000 000 0000", "Hello, I'd like to order Arise & Shine (Paperback).")).toBe(
      "https://wa.me/2340000000000?text=Hello%2C%20I'd%20like%20to%20order%20Arise%20%26%20Shine%20(Paperback).",
    ));
  it("builds a mailto link with subject and body", () =>
    expect(emailHref("hello@example.com", "Order: Arise & Shine (Paperback)", "Hi")).toBe(
      "mailto:hello@example.com?subject=Order%3A%20Arise%20%26%20Shine%20(Paperback)&body=Hi",
    ));
  it("leaves the body out when there is none", () =>
    expect(emailHref("hello@example.com", "Bulk order")).toBe("mailto:hello@example.com?subject=Bulk%20order"));
});

describe("buyLink", () => {
  const order = { message: "Hello", subject: "Order: X (Ebook)" };
  const contact = { phone: "+234 000 000 0000", email: "hello@example.com" };

  it("opens a store in a new tab", () =>
    expect(buyLink({ kind: "store", label: "Buy on Selar", href: "https://selar.co/x" }, order, contact)).toEqual({
      href: "https://selar.co/x",
      newTab: true,
      placeholder: false,
    }));
  it("keeps a placeholder store link in the same tab and marks it, so a click can go nowhere", () =>
    expect(buyLink({ kind: "store", label: "Buy on Amazon", href: "#" }, order, contact)).toEqual({
      href: "#",
      newTab: false,
      placeholder: true,
    }));
  it("sends WhatsApp orders to the ministry's number in a new tab", () =>
    expect(buyLink({ kind: "whatsapp", label: "Order on WhatsApp" }, order, contact)).toEqual({
      href: "https://wa.me/2340000000000?text=Hello",
      newTab: true,
      placeholder: false,
    }));
  it("sends email orders to the ministry's address", () =>
    expect(buyLink({ kind: "email", label: "Order by email" }, order, contact)).toEqual({
      href: "mailto:hello@example.com?subject=Order%3A%20X%20(Ebook)&body=Hello",
      newTab: false,
      placeholder: false,
    }));
});
