import path from "node:path";
import type { Payload } from "payload";
import { afterAll, beforeAll, expect, it } from "vitest";
import type { AudioMessage } from "@/content/types";
import {
  queryAbout,
  queryAudioMessages,
  queryContact,
  queryEventDates,
  queryEventProgrammes,
  queryEventsContent,
  queryHome,
  queryMediaPage,
  queryPageIntro,
  queryShopContent,
  queryShopItems,
  querySiteSettings,
  querySocialLinks,
  queryTeachings,
  queryVideoOverrides,
  queryWordForToday,
} from "@/lib/cms/queries";
import { normalize } from "@/test/normalize";
import { getTestPayload } from "@/test/payload";
import { aboutContent } from "./data/about";
import { contactContent } from "./data/contact";
import { eventProgrammes, events, eventsContent, wordForToday } from "./data/events";
import { homeContent } from "./data/home";
import { audioMessages, mediaPage, videoOverrides } from "./data/media";
import { pageIntros } from "./data/pages";
import { shopContent, shopItems } from "./data/shop";
import { siteSettings, socialLinks } from "./data/site";
import { teachings } from "./data/teachings";
import { SEED_ASSETS_DIR, SeedRefusedError, seed, seedImages } from "./seed";

const admin = { email: "admin@example.com", password: "integration-test-password" };
const basename = (src: string) => path.posix.basename(src);

let payload: Payload;

beforeAll(async () => {
  payload = await getTestPayload();
  await seed(payload, { reset: true, assetsDir: SEED_ASSETS_DIR, admin });
});

afterAll(async () => {
  await payload?.destroy();
});

it("reads back exactly what was seeded", async () => {
  expect(normalize(await querySiteSettings(payload, false))).toEqual(normalize(siteSettings));
  expect(normalize(await querySocialLinks(payload, false))).toEqual(socialLinks);
  expect(normalize(await queryHome(payload, false))).toEqual(normalize(homeContent));
  expect(normalize(await queryTeachings(payload, false))).toEqual(normalize(teachings));
  expect(normalize(await queryWordForToday(payload, false))).toEqual(normalize(wordForToday));
  expect(normalize(await queryAbout(payload, false))).toEqual(normalize(aboutContent));
  expect(await queryContact(payload, false)).toEqual(contactContent);
  expect(await queryEventsContent(payload, false)).toEqual(eventsContent);
  expect(normalize(await queryPageIntro(payload, false, "events"))).toEqual(normalize(pageIntros.events));
  expect(normalize(await queryEventProgrammes(payload, false))).toEqual(normalize(eventProgrammes));
  expect(normalize(await queryShopContent(payload, false))).toEqual(normalize(shopContent));
  expect(normalize(await queryShopItems(payload, false))).toEqual(normalize(shopItems));
  expect(await queryMediaPage(payload, false)).toEqual(mediaPage);
  expect(await queryVideoOverrides(payload, false)).toEqual(videoOverrides);
});

it("keeps event times and audio details", async () => {
  const dates = await queryEventDates(payload, false);
  const row = (e: (typeof events)[number]) => [
    e.title,
    Date.parse(e.startsAt),
    e.endsAt && Date.parse(e.endsAt),
    e.location,
    e.venue,
    e.description,
    e.registration,
    e.programme,
  ];
  expect(dates.map(row)).toEqual(events.map(row));
  // The id is the database's, and the file is served from a new URL under its own name.
  const comparable = ({ recordedAt, src, ...rest }: AudioMessage) => ({ ...rest, id: undefined, at: Date.parse(recordedAt), file: basename(src) });
  expect((await queryAudioMessages(payload, false)).map(comparable)).toEqual(audioMessages.map(comparable));
});

it("uploads files under their original names", async () => {
  const { docs } = await payload.find({ collection: "images", pagination: false });
  expect(docs.map((doc) => doc.filename).sort()).toEqual(seedImages().map((image) => basename(image.src)).sort());
});

it("refuses to run over existing content without --reset", async () =>
  expect(seed(payload, { reset: false, assetsDir: SEED_ASSETS_DIR, admin })).rejects.toBeInstanceOf(SeedRefusedError));

it("creates one admin, and reseeding does not duplicate anything", async () => {
  await seed(payload, { reset: true, assetsDir: SEED_ASSETS_DIR, admin });
  expect((await payload.find({ collection: "users" })).docs.map((u) => u.role)).toEqual(["admin"]);
  expect((await payload.count({ collection: "shop-items" })).totalDocs).toBe(shopItems.length);
});
