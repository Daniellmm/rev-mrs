import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { previewUi } from "@/content/ui";
import { PreviewPill } from "./PreviewPill";

const html = (framed: boolean | null) => renderToStaticMarkup(createElement(PreviewPill, { framed }));

describe("the Previewing drafts pill", () => {
  it("shows outside the dashboard, with a way out of Draft Mode", () => {
    expect(html(false)).toContain(previewUi.label);
    expect(html(false)).toContain('action="/next/exit-preview"');
  });
  it("stays out of the dashboard's frame", () => expect(html(true)).toBe(""));
  it("shows nothing until the page knows where it is", () => expect(html(null)).toBe(""));
});
