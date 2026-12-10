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
