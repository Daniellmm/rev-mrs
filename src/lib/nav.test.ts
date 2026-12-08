import { describe, expect, it } from "vitest";
import { isActivePath } from "./nav";

describe("isActivePath", () => {
  it("matches the exact path", () => {
    expect(isActivePath("/about", "/about")).toBe(true);
  });

  it("matches nested paths under a section", () => {
    expect(isActivePath("/media/some-series", "/media")).toBe(true);
  });

  it("only marks Home on the home page itself", () => {
    expect(isActivePath("/", "/")).toBe(true);
    expect(isActivePath("/about", "/")).toBe(false);
  });

  it("does not match a section that merely shares a prefix", () => {
    expect(isActivePath("/shopping", "/shop")).toBe(false);
  });
});
