import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { pageErrorUi } from "@/content/ui";
import { PageError } from "./PageError";

const html = (framed: boolean | null) => renderToStaticMarkup(createElement(PageError, { framed, retry: () => {} }));
/** React writes an apostrophe as &#x27; in markup. */
const asHtml = (text: string) => text.replaceAll("'", "&#x27;");

describe("the page error", () => {
  it("tells the assistant what to do, inside the dashboard", () => {
    expect(html(true)).toContain(pageErrorUi.dashboard);
    expect(html(true)).not.toContain(pageErrorUi.heading);
  });

  it("gives visitors a plain message and a way to try again", () => {
    expect(html(false)).toContain(`>${pageErrorUi.heading}<`);
    expect(html(false)).toContain(asHtml(pageErrorUi.text));
    expect(html(false)).toMatch(/<button[^>]*type="button"[^>]*>Try again<\/button>/);
    expect(html(false)).not.toContain(pageErrorUi.dashboard);
  });

  it("renders nothing while it isn't known where the page is", () => expect(html(null)).toBe(""));
});
