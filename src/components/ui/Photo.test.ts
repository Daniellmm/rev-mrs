import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ImageAsset } from "@/content/types";
import { Photo } from "./Photo";

const html = (asset: ImageAsset, fit?: "cover" | "contain") =>
  renderToStaticMarkup(createElement(Photo, { asset, sizes: "100vw", fit }));

describe("Photo", () => {
  it("moves a cover photo to its focus point", () =>
    expect(html({ src: "/a.jpg", alt: "a", focal: { x: 30, y: 70 } })).toMatch(/object-position:\s*30% 70%/));

  it("leaves cut-outs anchored to the bottom", () =>
    expect(html({ src: "/a.png", alt: "a", focal: { x: 30, y: 70 } }, "contain")).not.toMatch(/object-position/));

  it("adds nothing without a focus point", () => expect(html({ src: "/a.jpg", alt: "a" })).not.toMatch(/object-position/));
});
