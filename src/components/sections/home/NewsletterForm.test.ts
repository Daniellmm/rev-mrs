import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { NewsletterForm } from "./NewsletterForm";

describe("NewsletterForm before hydration", () => {
  // Without React's submit handler the form would do a native GET to /?email=…,
  // putting the address in the URL, history and server logs. A disabled submit
  // button also blocks implicit submission (Enter in the field).
  it("renders the submit button disabled in the server HTML", () => {
    const html = renderToStaticMarkup(createElement(NewsletterForm));
    expect(html).toMatch(/<button[^>]*type="submit"[^>]*disabled=""/);
  });
});
