import path from "node:path";
import type { Payload } from "payload";
import { afterAll, beforeAll, expect, it } from "vitest";
import { SEED_ASSETS_DIR, seed } from "@/cms/seed/seed";
import { getTestPayload } from "@/test/payload";
import { queryAbout, queryAboutBooks, queryAudioMessages, queryEventDates, queryEventProgramme, queryEventProgrammes, queryEventsContent, queryShopItem, queryShopItems, queryTeachings, queryVideoOverrides } from "./queries";

const context = { disableRevalidate: true };
const admin = { email: "admin@example.com", password: "integration-test-password" };

let payload: Payload;

/** Documents saved as drafts and never published (Review Focus 1). */
beforeAll(async () => {
  payload = await getTestPayload();
  await seed(payload, { reset: true, assetsDir: SEED_ASSETS_DIR, admin });
  const image = (await payload.find({ collection: "images", limit: 1 })).docs[0].id;
  const draft = { draft: true, context } as const;

  await payload.create({
    collection: "shop-items",
    ...draft,
    data: {
      kind: "book",
      slug: "hidden-book",
      heading: "The *Hidden* Book",
      blurb: "Not yet.",
      year: 2030,
      cover: "paper",
      mockup: image,
      description: "Soon.",
      formats: [{ label: "Paperback", priceNgn: 7500, priceUsd: 15 }],
    },
  });
  await payload.create({
    collection: "event-programmes",
    ...draft,
    data: { slug: "hidden-programme", heading: "Hidden *Programme*", blurb: "Not yet.", image },
  });
  await payload.create({
    collection: "event-dates",
    ...draft,
    data: { title: "Hidden date", startsAt: "2027-01-01T10:00:00.000Z", startsAt_tz: "Africa/Lagos", location: "Lagos, Nigeria", image },
  });
  await payload.create({
    collection: "audio-messages",
    ...draft,
    data: { title: "Hidden message", heading: "Hidden *message*", recordedAt: "2026-11-01T10:00:00.000Z", recordedAt_tz: "Africa/Lagos", cover: "ember" },
    filePath: path.join(SEED_ASSETS_DIR, "audio/placeholders/understanding-the-times.m4a"),
  });
  await payload.create({ collection: "video-edits", ...draft, data: { youtubeId: "mKO4UDsEkzI", hidden: true } });
});

afterAll(async () => {
  await payload?.destroy();
});

it("never-published documents stay hidden from visitors", async () => {
  expect((await queryShopItems(payload, false)).map((i) => i.slug)).not.toContain("hidden-book");
  expect(await queryShopItem(payload, false, "hidden-book")).toBeUndefined();
  expect(await queryEventProgramme(payload, false, "hidden-programme")).toBeUndefined();
  expect((await queryEventDates(payload, false)).map((e) => e.title)).not.toContain("Hidden date");
  expect((await queryAudioMessages(payload, false)).map((a) => a.title)).not.toContain("Hidden message");
  expect(await queryVideoOverrides(payload, false)).not.toHaveProperty("mKO4UDsEkzI");
});

it("Draft Mode shows them", async () => {
  expect(await queryShopItem(payload, true, "hidden-book")).toBeDefined();
  expect(await queryEventProgramme(payload, true, "hidden-programme")).toBeDefined();
  expect(await queryVideoOverrides(payload, true)).toHaveProperty("mKO4UDsEkzI", { hidden: true });
});

it("an unfinished draft leaves Draft Mode working, without it", async () => {
  // "Save draft" skips required fields, so a half-filled new document is normal. The navbar reads
  // programmes and event dates on every page, so one such draft must not break every preview.
  const draft = { draft: true, context } as const;
  await payload.create({ collection: "event-programmes", ...draft, data: { heading: "Half *done*" } as never });
  await payload.create({ collection: "event-dates", ...draft, data: { title: "Half done" } as never });
  await payload.create({ collection: "shop-items", ...draft, data: { kind: "course", heading: "Half *done*" } as never });

  const programmes = await queryEventProgrammes(payload, true);
  expect(programmes.map((p) => p.slug)).toContain("hidden-programme");
  expect(programmes.map((p) => p.slug)).not.toContain("half-done");
  const dates = await queryEventDates(payload, true);
  expect(dates.map((e) => e.title)).toContain("Hidden date");
  expect(dates.map((e) => e.title)).not.toContain("Half done");
  const items = await queryShopItems(payload, true);
  expect(items.map((i) => i.slug)).toContain("hidden-book");
  expect(items.map((i) => i.slug)).not.toContain("half-done");
});

it("a published Home that points at a draft-only book leaves that card out", async () => {
  const user = (await payload.find({ collection: "users", limit: 1 })).docs[0];
  const hidden = (await payload.find({ collection: "shop-items", draft: true, where: { slug: { equals: "hidden-book" } } })).docs[0];
  const home = await payload.findGlobal({ slug: "home", depth: 0 });
  await payload.updateGlobal({
    slug: "home",
    data: { teachings: { ...home.teachings, entries: [...(home.teachings.entries ?? []), { blockType: "book", item: hidden.id }] }, _status: "published" },
    context,
    user,
  });

  expect((await queryTeachings(payload, false)).map((t) => t.id)).not.toContain("hidden-book");
  expect((await queryTeachings(payload, true)).map((t) => t.id)).toContain("hidden-book");
});

it("the About page's raw books are the ones it draws", async () => {
  const raw = await queryAboutBooks(payload, true);
  const drawn = (await queryAbout(payload, true)).books.items.map((b) => b.id);
  expect(raw.map((b) => b.slug).sort()).toEqual([...drawn].sort());
  expect(raw.map((b) => b.slug)).toContain("hidden-book");
});

it("the Events page's words and a programme's questions come back", async () => {
  expect((await queryEventsContent(payload, false)).labels.nextUp).toBe("Next up");
  const [first] = await queryEventProgrammes(payload, false);
  expect(first.faqs.length).toBeGreaterThan(0);
});

it("a programme and a date saved without the new details still map, with nothing extra", async () => {
  expect(await queryEventProgramme(payload, true, "hidden-programme")).toMatchObject({ about: [], faqs: [], gallery: [] });
  const hidden = (await queryEventDates(payload, true)).find((e) => e.title === "Hidden date");
  expect(hidden?.registration).toBe("none");
  expect(hidden).not.toHaveProperty("venue");
});
