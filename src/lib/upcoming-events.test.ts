import { describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ cacheLife: vi.fn(), cacheTag: vi.fn() }));
vi.mock("next/headers", () => ({ draftMode: async () => ({ isEnabled: false }) }));
vi.mock("./cms/client", () => ({ getCms: async () => ({}) }));
vi.mock("./cms/queries", () => ({ queryEventDates: async () => [] }));

import { cacheTag } from "next/cache";
import { getNextEvent } from "./upcoming-events";

describe("getNextEvent", () => {
  it("refreshes when a programme changes, since the card links to the programme's page", async () => {
    await getNextEvent();
    const tags = vi.mocked(cacheTag).mock.calls.flat();
    expect(tags).toEqual(expect.arrayContaining(["event-dates", "event-programmes", "images"]));
  });
});
