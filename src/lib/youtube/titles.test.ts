import { describe, expect, it } from "vitest";
import { cleanTitle, toHeading } from "./titles";

describe("cleanTitle", () => {
  it.each([
    ["WHAT DO YOU WANT IN YOUR MARRIAGE? || REV. STELLA AJETOMOBI", "What Do You Want in Your Marriage?"],
    ["ORDINATION OF GOD'S BLESSINGS || REV. STELLA AJETOMOBI", "Ordination of God's Blessings"],
    [
      "Powerful Prophetic Declaration & Confession for your Home - Rev Stella Ajetomobi",
      "Powerful Prophetic Declaration & Confession for your Home",
    ],
    ["PRAY IN SPIRIT WITH REV. STELAMARIS AJETOMOBI", "Pray in Spirit"],
    ["You are responsible for your Measure Of Grace? || Rev.  Stella Ajetomobi", "You are responsible for your Measure Of Grace?"],
    [
      "Until the Great commission is fulfilled, we cannot say the the nation are His \n\nRev. Stellamaris Aje",
      "Until the Great commission is fulfilled, we cannot say the the nation are His",
    ],
    ["60th Birthday Celebration of Rev. Stellamaris Ajetomobi", "60th Birthday Celebration of Rev. Stellamaris Ajetomobi"],
    ["14 June 2026", "14 June 2026"],
    ["  TAKE   YOUR PORTION  ", "Take Your Portion"],
    // Never empty: falls back to the trimmed original.
    ["|| REV. STELLA AJETOMOBI", "|| REV. STELLA AJETOMOBI"],
  ])("cleanTitle(%j) → %j", (raw, expected) => {
    expect(cleanTitle(raw)).toBe(expected);
  });
});

describe("toHeading", () => {
  it("lower-cases the accent word", () => {
    expect(toHeading("What Do You Want in Your Marriage?")).toEqual([
      { text: "What Do You Want in Your " },
      { text: "marriage?", accent: true },
    ]);
  });

  it("keeps proper nouns capitalised", () => {
    expect(toHeading("Glory to God")).toEqual([{ text: "Glory to " }, { text: "God", accent: true }]);
  });

  it("accents a one-word title whole", () => {
    expect(toHeading("Amen")).toEqual([{ text: "amen", accent: true }]);
  });
});
