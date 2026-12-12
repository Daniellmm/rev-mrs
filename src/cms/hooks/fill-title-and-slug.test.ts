import { describe, expect, it } from "vitest";
import { fillTitleAndSlug, fillTitleAndSlugHook } from "./fill-title-and-slug";

describe("fillTitleAndSlug", () => {
  it("fills the title from the heading, and the slug from the title", () =>
    expect(fillTitleAndSlug({ heading: "Back to *Bethel* Retreat" })).toEqual({
      heading: "Back to *Bethel* Retreat",
      title: "Back to Bethel Retreat",
      slug: "back-to-bethel-retreat",
    }));

  it("keeps a slug that is already set", () =>
    expect(fillTitleAndSlug({ heading: "New *Name*", slug: "old-address" }).slug).toBe("old-address"));

  it("refills a slug the editor cleared", () => expect(fillTitleAndSlug({ heading: "New *Name*", slug: "" }).slug).toBe("new-name"));

  it("leaves the slug unset while there is no title to make it from", () =>
    expect(fillTitleAndSlug<{ heading: string; slug?: string }>({ heading: "" }).slug).toBeUndefined());
});

describe("fillTitleAndSlugHook", () => {
  it("keeps the saved slug when an update leaves it out", async () => {
    const data = await fillTitleAndSlugHook({
      data: { heading: "New *Name*" },
      originalDoc: { slug: "old-address" },
    } as never);
    expect(data).toMatchObject({ title: "New Name", slug: "old-address" });
  });
});

describe("fillTitleAndSlugHook with autosave", () => {
  /** A request whose database says whether the document was ever published. */
  const reqWith = (published: boolean) => {
    const asked: unknown[] = [];
    const req = { payload: { count: async (args: unknown) => (asked.push(args), { totalDocs: published ? 1 : 0 }) } };
    return { req, asked };
  };
  const draft = { id: 3, title: "Faith", slug: "faith", _status: "draft" };

  it("lets the address follow the heading until the first Publish, as autosave saves a half-typed heading", async () => {
    const { req, asked } = reqWith(false);
    const data = await fillTitleAndSlugHook({
      data: { heading: "Faith in the *Fire*", slug: "faith" },
      originalDoc: draft,
      collection: { slug: "shop-items" },
      req,
    } as never);
    expect(data).toMatchObject({ title: "Faith in the Fire", slug: "faith-in-the-fire" });
    expect(asked).toEqual([
      expect.objectContaining({
        collection: "shop-items",
        where: { and: [{ id: { equals: 3 } }, { _status: { equals: "published" } }] },
      }),
    ]);
  });

  it("keeps a published page's address when its heading changes in a new draft", async () => {
    const data = await fillTitleAndSlugHook({
      data: { heading: "Faith in the *Fire*", slug: "faith" },
      originalDoc: draft,
      collection: { slug: "shop-items" },
      req: reqWith(true).req,
    } as never);
    expect(data).toMatchObject({ slug: "faith" });
  });

  it("keeps an address the editor typed themselves, before the first Publish too", async () => {
    const { req } = reqWith(false);
    const typed = await fillTitleAndSlugHook({
      data: { heading: "Faith in the *Fire*", slug: "fire" },
      originalDoc: draft,
      collection: { slug: "shop-items" },
      req,
    } as never);
    expect(typed).toMatchObject({ slug: "fire" });
    const later = await fillTitleAndSlugHook({
      data: { heading: "Faith in the *Fire* again", slug: "fire" },
      originalDoc: { ...draft, title: "Faith in the Fire", slug: "fire" },
      collection: { slug: "shop-items" },
      req,
    } as never);
    expect(later).toMatchObject({ slug: "fire" });
  });
});
