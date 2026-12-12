import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { ImageThumbCell } from "./ImageThumbCell";

const row = {
  id: 7,
  alt: "Morning light falling across an open Bible",
  url: "/api/images/file/word-for-today.jpg",
  sizes: { thumbnail: { url: "/api/images/file/word-for-today-400x500.jpg" } },
};

const html = (rowData: Record<string, unknown>, link = true) =>
  renderToStaticMarkup(createElement(ImageThumbCell, { rowData, link, collectionSlug: "images" } as never));

describe("the Images list's picture", () => {
  it("shows the image's small preview", () => expect(html(row)).toContain('src="/api/images/file/word-for-today-400x500.jpg"'));

  it("falls back to the full image when there is no small preview", () =>
    expect(html({ ...row, sizes: { thumbnail: { url: null } } })).toContain('src="/api/images/file/word-for-today.jpg"'));

  it("crops around the image's focus point", () => expect(html({ ...row, focalX: 30, focalY: 70 })).toMatch(/object-position:\s*30% 70%/));

  it("describes the picture for people who can't see it", () =>
    expect(html(row)).toContain('alt="Morning light falling across an open Bible"'));

  it("opens the image when clicked", () => expect(html(row)).toContain('href="/admin/collections/images/7"'));

  it("isn't a link in a column Payload doesn't link", () => expect(html(row, false)).not.toContain("href="));

  it("draws nothing on the image's own page, where Payload also renders it, with no row", () =>
    // Payload 3.95 renders a ui field's Cell in the edit form too (its key check reads the
    // array's indices), without rowData.
    expect(renderToStaticMarkup(createElement(ImageThumbCell, { collectionSlug: "images" } as never))).toBe(""));

  it("says so when the image has no file", () => expect(html({ id: 8, alt: "Lost", url: null, sizes: null })).toContain("No picture"));
});
