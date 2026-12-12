import type { CollectionConfig, Field, GlobalConfig } from "payload";
import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

import { revalidateTag } from "next/cache";
import { AudioMessages } from "./collections/AudioMessages";
import { EventDates } from "./collections/EventDates";
import { EventProgrammes } from "./collections/EventProgrammes";
import { Images } from "./collections/Images";
import { ShopItems } from "./collections/ShopItems";
import { Users } from "./collections/Users";
import { VideoEdits } from "./collections/VideoEdits";
import { globals } from "./globals";
import { livePreview } from "./live-preview";

const contentCollections: CollectionConfig[] = [ShopItems, EventProgrammes, EventDates, VideoEdits, AudioMessages];
const collections: CollectionConfig[] = [...contentCollections, Images, Users];
const everything: Array<CollectionConfig | GlobalConfig> = [...collections, ...globals];

const hookArgs = { context: {}, doc: { id: 1 }, previousDoc: { id: 1 }, req: {}, operation: "update" } as never;

const groupsBySlug = () => Object.fromEntries(everything.map((entity) => [entity.slug, entity.admin?.group]));

/** Named fields with no hint for the editor. Rows, tabs and other layout-only fields need none. */
function fieldsWithoutDescription(): string[] {
  const missing: string[] = [];
  const walk = (fields: Field[], at: string) => {
    for (const field of fields) {
      if (field.type === "ui") continue;
      const name = "name" in field && field.name ? field.name : undefined;
      const where = name ? `${at}.${name}` : at;
      const description = (field as { admin?: { description?: unknown } }).admin?.description;
      if (name && !description) missing.push(where);
      if ("fields" in field) walk(field.fields, where);
      if (field.type === "blocks") for (const block of field.blocks ?? []) walk(block.fields, `${where}.${block.slug}`);
      if (field.type === "tabs") for (const tab of field.tabs) walk(tab.fields, "name" in tab && tab.name ? `${where}.${tab.name}` : where);
    }
  };
  for (const entity of everything) walk(entity.fields, entity.slug);
  return missing;
}

/**
 * Fields that draw a component of their own in the edit form. Payload sends such components
 * with every form-state reply; with cacheComponents, one that isn't ready in time blanks the
 * whole dashboard and its Live Preview for up to a second. List columns (Cell) aren't in the form.
 */
function fieldsWithFormComponents(): string[] {
  const found: string[] = [];
  const walk = (fields: Field[], at: string) => {
    for (const field of fields) {
      const name = "name" in field && field.name ? field.name : undefined;
      const where = name ? `${at}.${name}` : at;
      const components = (field as { admin?: { components?: Record<string, unknown> } }).admin?.components ?? {};
      const inForm = Object.keys(components).filter((key) => key !== "Cell");
      if (inForm.length > 0) found.push(`${where} (${inForm.join(", ")})`);
      if ("fields" in field) walk(field.fields, where);
      if (field.type === "blocks") for (const block of field.blocks ?? []) walk(block.fields, `${where}.${block.slug}`);
      if (field.type === "tabs") for (const tab of field.tabs) walk(tab.fields, "name" in tab && tab.name ? `${where}.${tab.name}` : where);
    }
  };
  for (const entity of everything) walk(entity.fields, entity.slug);
  return found;
}

describe("dashboard config", () => {
  beforeEach(() => vi.mocked(revalidateTag).mockClear());

  it("has the eight globals of spec §4.1", () =>
    expect(globals.map((g) => g.slug).sort()).toEqual(
      ["about", "contact", "events-page", "home", "media-page", "shop-page", "site-settings", "word-for-today"].sort(),
    ));

  it("every content collection and global keeps 20 drafted versions, autosaving except audio", () => {
    const autosave = { autosave: { interval: 300 } };
    for (const c of contentCollections) {
      expect(c.versions, c.slug).toMatchObject({ drafts: c.slug === "audio-messages" ? true : autosave, maxPerDoc: 20 });
    }
    for (const g of globals) expect(g.versions, g.slug).toMatchObject({ drafts: autosave, max: 20 });
  });

  it("every collection and global clears its own tag", async () => {
    for (const c of [...contentCollections, Images]) {
      vi.mocked(revalidateTag).mockClear();
      for (const hook of [...(c.hooks?.afterChange ?? []), ...(c.hooks?.afterDelete ?? [])]) await hook(hookArgs);
      expect(vi.mocked(revalidateTag).mock.calls, c.slug).toEqual([
        [c.slug, { expire: 0 }],
        [c.slug, { expire: 0 }],
      ]);
    }
    for (const g of globals) {
      vi.mocked(revalidateTag).mockClear();
      for (const hook of g.hooks?.afterChange ?? []) await hook(hookArgs);
      expect(vi.mocked(revalidateTag).mock.calls, g.slug).toEqual([[g.slug, { expire: 0 }]]);
    }
  });

  it("the sidebar groups follow the spec", () =>
    expect(groupsBySlug()).toEqual({
      home: "Pages",
      about: "Pages",
      contact: "Pages",
      "events-page": "Pages",
      "shop-page": "Pages",
      "media-page": "Pages",
      "site-settings": "Site",
      "word-for-today": "Site",
      "shop-items": "Shop",
      "event-programmes": "Events",
      "event-dates": "Events",
      images: "Media",
      "video-edits": "Media",
      "audio-messages": "Media",
      users: "Admin",
    }));

  it("every field has a hint", () => expect(fieldsWithoutDescription()).toEqual([]));

  it("no field draws its own component in the edit form, so typing never blanks the dashboard", () =>
    expect(fieldsWithFormComponents()).toEqual([]));

  it("every content collection and global previews its own page; Images and Users have no Preview", () => {
    const preview = (entity: CollectionConfig | GlobalConfig, doc: Record<string, unknown> = {}) =>
      entity.admin?.preview?.(doc, {} as never) ?? null;
    expect(Object.fromEntries([...contentCollections, ...globals].map((entity) => [entity.slug, preview(entity, { slug: "x" })]))).toEqual({
      "shop-items": "/next/preview?path=%2Fshop%2Fx",
      "event-programmes": "/next/preview?path=%2Fevents%2Fx",
      "event-dates": "/next/preview?path=%2F",
      "video-edits": "/next/preview?path=%2Fmedia",
      "audio-messages": "/next/preview?path=%2Fmedia",
      home: "/next/preview?path=%2F",
      about: "/next/preview?path=%2Fabout",
      contact: "/next/preview?path=%2Fcontact",
      "events-page": "/next/preview?path=%2Fevents",
      "shop-page": "/next/preview?path=%2Fshop",
      "media-page": "/next/preview?path=%2Fmedia",
      "site-settings": "/next/preview?path=%2F",
      "word-for-today": "/next/preview?path=%2F",
    });
    expect([Images.admin?.preview, Users.admin?.preview]).toEqual([undefined, undefined]);
  });
});

describe("the Images list", () => {
  const field = (name: string) => Images.fields.find((f) => "name" in f && f.name === name);

  it("shows a picture, its description and the date, not the file's address", () =>
    expect(Images.admin?.defaultColumns).toEqual(["picture", "alt", "updatedAt"]));

  it("draws the picture column with the thumbnail cell, storing nothing", () =>
    expect(field("picture")).toMatchObject({ type: "ui", label: "Picture", admin: { components: { Cell: "/cms/components/ImageThumbCell#ImageThumbCell" } } }));

  it("calls the alt text a description, and clicking it opens the image", () =>
    expect(field("alt")).toMatchObject({ label: "Description", admin: { components: { Cell: "/cms/components/ImageDescriptionCell#ImageDescriptionCell" } } }));
});

describe("Live Preview", () => {
  const url = (slug: string, data: Record<string, unknown>) => {
    const entity = everything.find((e) => e.slug === slug)!;
    const isGlobal = globals.includes(entity as GlobalConfig);
    const build = livePreview.url as (args: Record<string, unknown>) => string;
    return build({ data, req: {}, locale: {}, payload: {}, ...(isGlobal ? { globalConfig: entity } : { collectionConfig: entity }) });
  };

  it("is beside every form that has a Preview button, and only those", () => {
    expect([...(livePreview.collections ?? [])].sort()).toEqual(contentCollections.map((c) => c.slug).sort());
    expect([...(livePreview.globals ?? [])].sort()).toEqual(globals.map((g) => g.slug).sort());
  });

  it("shows the same page as the Preview button", () => {
    for (const entity of [...contentCollections, ...globals]) {
      for (const data of [{}, { slug: "x" }]) expect(url(entity.slug, data), entity.slug).toBe(entity.admin?.preview?.(data, {} as never));
    }
  });

  it("previews a new item's list until it has a slug", () => {
    expect(url("shop-items", {})).toBe("/next/preview?path=%2Fshop");
    expect(url("shop-items", { slug: "solitude" })).toBe("/next/preview?path=%2Fshop%2Fsolitude");
  });

  it("opens by default, with phone, tablet and desktop sizes", () => {
    expect(livePreview.openByDefault).toBe(true);
    expect(livePreview.breakpoints?.map((b) => [b.label, b.width, b.height])).toEqual([
      ["Phone", 375, 667],
      ["Tablet", 768, 1024],
      ["Desktop", 1440, 900],
    ]);
  });
});

describe("shop items", () => {
  it("marks formats required, so it shows a * like the other required fields", () =>
    expect(ShopItems.fields.find((f) => "name" in f && f.name === "formats")).toMatchObject({ required: true }));
});
