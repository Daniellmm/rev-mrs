import { describe, expect, it } from "vitest";
import { FRAMED_ATTRIBUTE, markFramedScript } from "./framed-script";

/** Runs the inline script against a stand-in window, as the browser would before the first paint. */
function run(framed: "top" | "framed" | "unreadable"): Record<string, string> {
  const attributes: Record<string, string> = {};
  const document = { documentElement: { setAttribute: (name: string, value: string) => (attributes[name] = value) } };
  const window: Record<string, unknown> = {};
  window.self = window;
  if (framed === "top") window.top = window;
  else if (framed === "framed") window.top = {};
  else
    Object.defineProperty(window, "top", {
      get() {
        throw new Error("blocked");
      },
    });
  new Function("window", "document", markFramedScript)(window, document);
  return attributes;
}

describe("markFramedScript", () => {
  it("marks the page when it is shown inside a frame, like the dashboard's Live Preview", () =>
    expect(run("framed")).toEqual({ [FRAMED_ATTRIBUTE]: "" }));

  it("leaves a page opened on its own unmarked", () => expect(run("top")).toEqual({}));

  it("marks the page when the browser won't say whether it is framed", () =>
    expect(run("unreadable")).toEqual({ [FRAMED_ATTRIBUTE]: "" }));
});
