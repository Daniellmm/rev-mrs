import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ImageDescriptionCell } from "./ImageDescriptionCell";

const html = (rowData: Record<string, unknown>) =>
  renderToStaticMarkup(createElement(ImageDescriptionCell, { rowData, cellData: rowData.alt, link: false, collectionSlug: "images" } as never));

describe("the Images list's description", () => {
  it("shows what the picture shows", () =>
    expect(html({ id: 7, alt: "Morning light falling across an open Bible" })).toContain(">Morning light falling across an open Bible<"));

  it("opens the image when clicked, though Payload links only the first column", () =>
    expect(html({ id: 7, alt: "Morning light" })).toContain('href="/admin/collections/images/7"'));

  it("still opens an image with no description", () => {
    const cell = html({ id: 9, alt: "" });
    expect(cell).toContain("No description");
    expect(cell).toContain('href="/admin/collections/images/9"');
  });
});
