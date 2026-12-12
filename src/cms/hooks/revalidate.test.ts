import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

import { revalidateTag } from "next/cache";
import { revalidateCollection, revalidateGlobal } from "./revalidate";

const hookArgs = ({ context, req = {} }: { context: Record<string, unknown>; req?: object }) =>
  ({ context, doc: { id: 1 }, previousDoc: { id: 1 }, req, collection: {}, global: {}, operation: "update" }) as never;

describe("cache clearing", () => {
  beforeEach(() => vi.mocked(revalidateTag).mockClear());

  it("clears a collection's tag when a document is saved or deleted", async () => {
    await revalidateCollection("shop-items").afterChange[0](hookArgs({ context: {} }));
    expect(revalidateTag).toHaveBeenCalledWith("shop-items", { expire: 0 });
    await revalidateCollection("shop-items").afterDelete[0](hookArgs({ context: {} }));
    expect(revalidateTag).toHaveBeenCalledTimes(2);
    expect(revalidateTag).toHaveBeenLastCalledWith("shop-items", { expire: 0 });
  });

  it("clears a global's tag when it is saved", async () => {
    await revalidateGlobal("home")(hookArgs({ context: {} }));
    expect(revalidateTag).toHaveBeenCalledWith("home", { expire: 0 });
  });

  it("clears nothing when the seed turns it off", async () => {
    await revalidateCollection("images").afterChange[0](hookArgs({ context: { disableRevalidate: true } }));
    await revalidateGlobal("home")(hookArgs({ context: { disableRevalidate: true } }));
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("leaves the cache alone for an autosave, which only changes a draft", async () => {
    const req = { searchParams: new URLSearchParams("autosave=true&draft=true") };
    await revalidateGlobal("home")(hookArgs({ context: {}, req }));
    await revalidateCollection("shop-items").afterChange[0](hookArgs({ context: {}, req }));
    expect(revalidateTag).not.toHaveBeenCalled();
  });

  it("still clears for Save draft, Publish and unpublish, which aren't autosaves", async () => {
    const req = { searchParams: new URLSearchParams("draft=true") };
    await revalidateCollection("audio-messages").afterChange[0](hookArgs({ context: {}, req }));
    expect(revalidateTag).toHaveBeenCalledWith("audio-messages", { expire: 0 });
  });

  it("hands the document back unchanged", async () => {
    expect(await revalidateCollection("images").afterChange[0](hookArgs({ context: {} }))).toEqual({ id: 1 });
  });
});
