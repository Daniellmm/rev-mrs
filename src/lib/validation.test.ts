import { describe, expect, it } from "vitest";
import { isValidEmail } from "./validation";

describe("isValidEmail", () => {
  it.each([
    "hello@example.com",
    "a@b.co",
    "  Hello@Example.COM  ",
    "first.last+tag@mail.co.uk",
  ])("accepts %j", (value) => {
    expect(isValidEmail(value)).toBe(true);
  });

  it.each([
    "",
    "   ",
    "hello",
    "hello@",
    "@example.com",
    "hello@example",
    "he llo@example.com",
    "a@@b.com",
    `${"a".repeat(250)}@b.com`,
  ])("rejects %j", (value) => {
    expect(isValidEmail(value)).toBe(false);
  });
});
