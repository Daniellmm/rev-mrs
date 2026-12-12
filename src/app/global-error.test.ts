import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// next/font only works in Next's compiler, so the fonts are stubbed.
vi.mock("@/app/fonts", () => ({ fontVariables: "site-fonts" }));

import GlobalError from "./global-error";

describe("the global error page", () => {
  it("renders a whole document, since it replaces the site's layout", () => {
    const html = renderToStaticMarkup(createElement(GlobalError, { error: new Error("x"), retry: () => {} }));
    // React may move the <title> into a <head> it adds, so only the outer document is pinned.
    expect(html).toMatch(/^<html lang="en" class="site-fonts">/);
    expect(html).toMatch(/<body[^>]*>/);
    expect(html).toContain("</body></html>");
  });
});
