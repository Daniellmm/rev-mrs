import { expect, it } from "vitest";
import { slugParams } from "./static-params";

it("lists one param per slug", () => expect(slugParams(["a", "b"])).toEqual([{ slug: "a" }, { slug: "b" }]));

it("gives a placeholder when there are none, which the page answers with a 404", () =>
  expect(slugParams([])).toEqual([{ slug: "__none__" }]));
