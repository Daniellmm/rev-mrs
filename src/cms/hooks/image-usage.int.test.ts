import path from "node:path";
import type { Payload } from "payload";
import { afterAll, beforeAll, expect, it } from "vitest";
import { SEED_ASSETS_DIR, seed } from "@/cms/seed/seed";
import { getTestPayload } from "@/test/payload";

const context = { disableRevalidate: true };
const admin = { email: "admin@example.com", password: "integration-test-password" };

let payload: Payload;

beforeAll(async () => {
  payload = await getTestPayload();
  await seed(payload, { reset: true, assetsDir: SEED_ASSETS_DIR, admin });
});

afterAll(async () => {
  await payload?.destroy();
});

// Review Focus 4
it("refuses to delete an image still in use, naming where", async () => {
  const heroPortrait = (await payload.findGlobal({ slug: "home", depth: 0 })).hero.portrait;
  await expect(payload.delete({ collection: "images", id: heroPortrait as number, context })).rejects.toThrow(/Home/);
  expect(await payload.findByID({ collection: "images", id: heroPortrait as number, disableErrors: true })).not.toBeNull();
});

it("deletes an unused image", async () => {
  const unused = await payload.create({
    collection: "images",
    data: { alt: "An unused photo" },
    filePath: path.join(SEED_ASSETS_DIR, "images/placeholders/event-01.jpg"),
    context,
  });
  await expect(payload.delete({ collection: "images", id: unused.id, context })).resolves.toMatchObject({ id: unused.id });
});
