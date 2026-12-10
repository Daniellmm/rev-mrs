import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("next/cache", () => ({ revalidateTag: vi.fn() }));

import { revalidateTag } from "next/cache";
import { revalidateCollection, revalidateGlobal } from "./revalidate";

const hookArgs = ({ context }: { context: Record<string, unknown> }) =>
  ({ context, doc: { id: 1 }, previousDoc: { id: 1 }, req: {}, collection: {}, global: {}, operation: "update" }) as never;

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

  it("hands the document back unchanged", async () => {
    expect(await revalidateCollection("images").afterChange[0](hookArgs({ context: {} }))).toEqual({ id: 1 });
  });
});
