import type { Field } from "payload";
import { describe, expect, it } from "vitest";
import { findImageUsage, imageIdsIn, preventDeletingUsedImage } from "./image-usage";

const fields: Field[] = [
  { name: "portrait", type: "upload", relationTo: "images" },
  { name: "collage", type: "upload", relationTo: "images", hasMany: true },
  { name: "stats", type: "array", fields: [{ name: "icon", type: "upload", relationTo: "images" }] },
  { name: "hero", type: "group", fields: [{ name: "image", type: "upload", relationTo: "images" }] },
  {
    name: "teachings",
    type: "blocks",
    blocks: [
      { slug: "videoSeries", fields: [{ name: "image", type: "upload", relationTo: "images" }] },
      { slug: "book", fields: [{ name: "item", type: "relationship", relationTo: "shop-items" }] },
    ],
  },
  { type: "tabs", tabs: [{ label: "More", fields: [{ name: "tabbed", type: "upload", relationTo: "images" }] }] },
  { name: "notAnImage", type: "upload", relationTo: "audio-messages" },
];

describe("imageIdsIn", () => {
  it("finds every image id in the data, however deep", () =>
    expect(
      imageIdsIn(fields, {
        portrait: 1,
        collage: [2, 3],
        stats: [{ icon: 4 }],
        hero: { image: 5 },
        teachings: [
          { blockType: "videoSeries", image: 6 },
          { blockType: "book", item: 99 },
        ],
        tabbed: 7,
        notAnImage: 8,
      }).sort(),
    ).toEqual([1, 2, 3, 4, 5, 6, 7]));

  it("reads populated images and skips empty fields", () =>
    expect(imageIdsIn(fields, { portrait: { id: 1, url: "/a.jpg" }, collage: null, stats: undefined })).toEqual([1]));
});

/** A stand-in for Payload with one global and one collection. */
const payload = {
  config: {
    globals: [{ slug: "home", label: "Home", fields: [{ name: "portrait", type: "upload", relationTo: "images" }] }],
    collections: [
      {
        slug: "shop-items",
        labels: { plural: "Shop items" },
        admin: { useAsTitle: "title" },
        fields: [{ name: "mockup", type: "upload", relationTo: "images" }],
      },
      { slug: "users", labels: { plural: "Users" }, admin: { useAsTitle: "email" }, fields: [{ name: "name", type: "text" }] },
    ],
  },
  findGlobal: async ({ draft }: { draft: boolean }) => ({ portrait: draft ? 9 : 1 }),
  find: async ({ collection, draft }: { collection: string; draft: boolean }) => ({
    docs: collection === "shop-items" ? [{ id: 1, title: "Solitude", mockup: draft ? 3 : 2 }] : [],
  }),
} as never;

describe("findImageUsage", () => {
  it("names the globals and documents that use an image, published or draft", async () => {
    expect(await findImageUsage(payload, 1)).toEqual(["Home"]);
    expect(await findImageUsage(payload, 9)).toEqual(["Home"]);
    expect(await findImageUsage(payload, "3")).toEqual(["Shop items: Solitude"]);
    expect(await findImageUsage(payload, 4)).toEqual([]);
  });

  it("stops an image in use from being deleted, saying where it is used", async () => {
    await expect(preventDeletingUsedImage({ id: 2, req: { payload } } as never)).rejects.toThrow(
      "This image is used on: Shop items: Solitude. Replace it there first.",
    );
    await expect(preventDeletingUsedImage({ id: 4, req: { payload } } as never)).resolves.toBeUndefined();
  });

  it("lets the seed's reset delete images still in use, since it rewrites every page after", async () =>
    expect(
      preventDeletingUsedImage({ id: 2, req: { payload }, context: { skipImageUsageCheck: true } } as never),
    ).resolves.toBeUndefined());
});
