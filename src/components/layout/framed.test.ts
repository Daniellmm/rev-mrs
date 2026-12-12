import { describe, expect, it } from "vitest";
import { isFramed } from "./framed";

describe("isFramed", () => {
  const top = {};
  it("is false for a page in its own tab", () => expect(isFramed({ self: top, top })).toBe(false));
  it("is true inside the dashboard's frame", () => expect(isFramed({ self: {}, top })).toBe(true));
  it("is true when the frame's parent can't be read", () =>
    expect(
      isFramed({
        self: {},
        get top(): unknown {
          throw new Error("blocked");
        },
      }),
    ).toBe(true));
});
