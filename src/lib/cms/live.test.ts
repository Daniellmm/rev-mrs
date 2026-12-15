import { describe, expect, it } from "vitest";
import { about, img } from "./__fixtures__/docs";
import { toAbout } from "./map";
import { formShaped, recorded } from "./__fixtures__/form";
import { mapOrKeep, readLiveMessage, remap, resolveLive } from "./live";

const twoPictures = { ...about, hero: { ...about.hero, collage: [img(6, "c1.jpg"), img(7, "c2.jpg")] } };

describe("readLiveMessage", () => {
  const origin = "http://localhost:3000";
  const data = { quote: "Hi" };
  const msg = (d: unknown, o = origin) => readLiveMessage({ origin: o, data: d }, origin);

  it("reads a message for one of the pages", () => {
    expect(msg({ type: "payload-live-preview", globalSlug: "about", data })).toEqual({ slug: "about", data });
  });

  it("ignores another origin, another type, a collection, an unknown page and the ready message", () => {
    expect(msg({ type: "payload-live-preview", globalSlug: "about", data }, "http://evil.test")).toBeNull();
    expect(msg({ type: "something-else", globalSlug: "about", data })).toBeNull();
    expect(msg({ type: "payload-live-preview", collectionSlug: "shop-items", globalSlug: "about", data })).toBeNull();
    expect(msg({ type: "payload-live-preview", globalSlug: "users", data })).toBeNull();
    expect(msg({ type: "payload-live-preview", globalSlug: "about", ready: true })).toBeNull();
  });
});

describe("resolveLive", () => {
  it("round-trips a page", () => {
    const { doc, unknown } = resolveLive(formShaped(twoPictures), recorded(twoPictures), twoPictures);
    expect(doc).toEqual(twoPictures);
    expect(unknown).toEqual([]);
  });

  it("resolves ids inside arrays after a reorder", () => {
    const form = formShaped(twoPictures) as typeof about;
    const swapped = { ...form, hero: { ...form.hero, collage: [7, 6] } };
    const { doc } = resolveLive(swapped, recorded(twoPictures), twoPictures);
    expect((doc as typeof about).hero.collage).toEqual([img(7, "c2.jpg"), img(6, "c1.jpg")]);
  });

  it("lists an id it has not seen and keeps the previous picture there", () => {
    const form = formShaped(about) as typeof about;
    const changed = { ...form, hero: { ...form.hero, portrait: 999 } };
    const { doc, unknown } = resolveLive(changed, recorded(about), about);
    expect(unknown).toEqual(["hero.portrait|999"]);
    expect((doc as typeof about).hero.portrait).toEqual(about.hero.portrait);
  });

  it("resolves a picture held as a relationTo and value pair", () => {
    const page = { id: 1, link: { relationTo: "images", value: img(4, "a.jpg") } };
    const { doc } = resolveLive({ id: 1, link: { relationTo: "images", value: 4 } }, recorded(page), page);
    expect(doc).toEqual(page);
  });

  it("leaves numbers in non-relationship fields alone", () => {
    const form = formShaped(about) as typeof about;
    const { doc } = resolveLive(form, recorded(about), about);
    expect((doc as typeof about).journey.milestones?.[0].year).toBe(2016);
  });
});

describe("mapOrKeep", () => {
  const halfDone = { ...about, hero: { ...about.hero, portrait: null } } as unknown as typeof about;

  it("returns the mapped value", () => {
    expect(mapOrKeep(() => toAbout(about, [], true), undefined)).toEqual({ value: toAbout(about, [], true), failed: false });
  });

  it("keeps the previous value and reports the failure when mapping throws", () => {
    const previous = toAbout(about, [], true);
    expect(mapOrKeep(() => toAbout(halfDone, [], true), previous)).toEqual({ value: previous, failed: true });
  });

  it("rethrows when there is nothing to keep", () => {
    expect(() => mapOrKeep(() => toAbout(halfDone, [], true), undefined)).toThrow();
  });
});

describe("remap", () => {
  const boom = (): number => {
    throw new Error("cannot draw");
  };

  it("counts every failed mapping of new documents, so each one can ask for a fill-in", () => {
    let state = remap(undefined, [1], () => 10);
    expect(state).toMatchObject({ value: 10, failures: 0 });
    state = remap(state, [2], boom);
    expect(state).toMatchObject({ value: 10, failed: true, failures: 1 });
    state = remap(state, [3], boom);
    expect(state).toMatchObject({ value: 10, failed: true, failures: 2 });
  });

  it("keeps the same state for the same documents", () => {
    const state = remap(undefined, [1], () => 10);
    expect(remap(state, [1], boom)).toBe(state);
  });
});

