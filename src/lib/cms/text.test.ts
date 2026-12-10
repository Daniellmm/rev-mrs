import { describe, expect, it } from "vitest";
import {
  dateOnly,
  formatAccentHeading,
  headingText,
  joinLines,
  joinParagraphs,
  parseAccentHeading,
  slugify,
  splitLines,
  splitParagraphs,
} from "./text";

describe("accent headings", () => {
  it("parses accent runs", () => {
    expect(parseAccentHeading("A voice of *grace* for this generation")).toEqual([
      { text: "A voice of " },
      { text: "grace", accent: true },
      { text: " for this generation" },
    ]);
    expect(parseAccentHeading("*Solitude*")).toEqual([{ text: "Solitude", accent: true }]);
    expect(parseAccentHeading("How can we *help* ?")).toEqual([
      { text: "How can we " },
      { text: "help", accent: true },
      { text: " ?" },
    ]);
  });

  it("formats a heading back", () =>
    expect(
      formatAccentHeading([{ text: "Raising a " }, { text: "Balanced", accent: true }, { text: " Child" }]),
    ).toBe("Raising a *Balanced* Child"));

  it("reads the title out of a heading", () =>
    expect(headingText("Arise & *Shine* Conference")).toBe("Arise & Shine Conference"));
});

describe("paragraphs and lines", () => {
  it("splits pasted paragraphs", () => {
    expect(splitParagraphs("a\n\nb")).toEqual(["a", "b"]);
    expect(splitParagraphs("a\r\n\r\nb")).toEqual(["a", "b"]);
    expect(splitParagraphs("\n\n a \n \t \n\n b \n")).toEqual(["a", "b"]);
    expect(splitParagraphs("line one\nline two")).toEqual(["line one\nline two"]);
    expect(splitParagraphs("")).toEqual([]);
    expect(joinParagraphs(["a", "b"])).toBe("a\n\nb");
  });

  it("splits lines", () => {
    expect(splitLines("Why We Pray\r\n\n  Praying the Word \n")).toEqual(["Why We Pray", "Praying the Word"]);
    expect(joinLines(["a", "b"])).toBe("a\nb");
  });
});

describe("slugify", () => {
  it("slugifies titles the way the current data does", () => {
    expect(slugify("Back to Bethel Retreat")).toBe("back-to-bethel-retreat");
    expect(slugify("Arise & Shine Conference")).toBe("arise-and-shine-conference");
    expect(slugify("Back to Bethel, session 1")).toBe("back-to-bethel-session-1");
    expect(slugify("Audio + study notes")).toBe("audio-study-notes");
    expect(slugify("The Pattern of the Lord’s Prayer")).toBe("the-pattern-of-the-lords-prayer");
    expect(slugify("  Café Révival!  ")).toBe("cafe-revival");
  });
});

describe("dateOnly", () => {
  it("gives the Lagos date", () => {
    expect(dateOnly("2026-12-08T12:00:00.000Z", "Africa/Lagos")).toBe("2026-12-08");
    expect(dateOnly("2026-12-08T23:30:00.000Z", "Africa/Lagos")).toBe("2026-12-09");
  });
});
