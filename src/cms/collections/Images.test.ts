import { describe, expect, it } from "vitest";
import { Images, limitImageSize } from "./Images";

const MB = 1024 * 1024;
const upload = (size: number) => ({ args: {}, operation: "create", req: { file: { name: "a.jpg", data: Buffer.alloc(0), mimetype: "image/jpeg", size } } }) as never;

describe("the 20 MB image limit", () => {
  it("refuses a larger image", () => expect(() => limitImageSize(upload(20 * MB + 1))).toThrow("This file is too large. The limit is 20 MB."));
  it("lets an image of 20 MB or less through", () => expect(() => limitImageSize(upload(20 * MB))).not.toThrow());
  it("lets a save without a new file through", () =>
    expect(() => limitImageSize({ args: {}, operation: "update", req: {} } as never)).not.toThrow());
  it("checks before Payload processes the file, which drops its size", () => {
    expect(Images.hooks?.beforeOperation).toContain(limitImageSize);
    expect(Images.hooks?.beforeValidate ?? []).toEqual([]);
  });
});
