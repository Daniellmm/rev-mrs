import { describe, expect, it } from "vitest";
import {
  accentHeading,
  endsAfterStart,
  exactCount,
  featuredPublished,
  fileSizeWithin,
  formatsRule,
  httpsUrl,
  metaForKind,
  nonBlank,
  optionalHttpsUrl,
  slugFormat,
  storeHref,
  youtubeId,
  type Verdict,
} from "./validation";

const ok = (verdict: Verdict) => expect(verdict).toBe(true);
const bad = (verdict: Verdict) => expect(typeof verdict).toBe("string");

describe("accentHeading", () => {
  it("accepts balanced accents and rejects blanks and stray asterisks", () => {
    ok(accentHeading("A voice of *grace*"));
    bad(accentHeading(""));
    bad(accentHeading("   "));
    bad(accentHeading("A *voice"));
    bad(accentHeading("A ** voice"));
  });

  it("enforces the accent count rule", () => {
    bad(accentHeading("Plain", { accents: "at-least-one" }));
    bad(accentHeading("*A* and *B*", { accents: "exactly-one" }));
    ok(accentHeading("Back to *Bethel* Retreat", { accents: "exactly-one" }));
  });

  it("lets an optional heading be empty, but still checks one that is filled in", () => {
    ok(accentHeading(undefined, { optional: true }));
    ok(accentHeading("", { optional: true }));
    bad(accentHeading("*x", { optional: true }));
  });
});

describe("exactCount", () => {
  it("wants exactly n rows", () => {
    ok(exactCount(4)([1, 2, 3, 4]));
    bad(exactCount(4)([1, 2, 3]));
    bad(exactCount(4)(undefined));
  });
});

describe("slugFormat", () => {
  it("wants lowercase words joined by single dashes", () => {
    ok(slugFormat("back-to-bethel"));
    bad(slugFormat("Back-to"));
    bad(slugFormat("a--b"));
    bad(slugFormat("-a"));
    bad(slugFormat("a_b"));
  });
});

describe("metaForKind", () => {
  it("requires the line for courses and series only", () => {
    bad(metaForKind("", "course"));
    bad(metaForKind(undefined, "series"));
    ok(metaForKind(undefined, "book"));
    ok(metaForKind("8 weeks · Online", "course"));
  });
});

describe("storeHref", () => {
  it("accepts the # placeholder or an http(s) URL", () => {
    ok(storeHref("#"));
    ok(storeHref("https://selar.com/x"));
    bad(storeHref(""));
    bad(storeHref("selar.com"));
    bad(storeHref("javascript:alert(1)"));
  });
});

describe("formatsRule", () => {
  const store = { blockType: "store", href: "#" };

  it("rejects no formats, a format with no way to buy, and a bad store link", () => {
    bad(formatsRule([]));
    bad(formatsRule([{ label: "Ebook", buy: [] }]));
    bad(formatsRule([{ label: "Ebook", buy: [{ blockType: "store", href: "" }] }]));
  });

  it("rejects labels that are the same once slugified", () => {
    bad(formatsRule([{ label: "Audio", buy: [store] }, { label: "audio", buy: [store] }]));
  });

  it("accepts formats that each have a way to buy", () => {
    ok(formatsRule([{ label: "Paperback", buy: [store, { blockType: "whatsapp" }] }]));
  });
});

describe("youtubeId", () => {
  it("wants an 11-character video id, not a URL", () => {
    ok(youtubeId("mKO4UDsEkzI"));
    bad(youtubeId("mKO4UDsEkz"));
    bad(youtubeId("https://youtu.be/mKO4UDsEkzI"));
  });
});

describe("httpsUrl", () => {
  it("wants a full https URL with no spaces", () => {
    ok(httpsUrl("https://x.com/stellaajetomobi"));
    bad(httpsUrl("http://x.com/a"));
    bad(httpsUrl("https://x.com/a b"));
    bad(httpsUrl("x.com"));
  });
});

describe("featuredPublished", () => {
  it("only accepts a published item", () => {
    ok(featuredPublished("published"));
    bad(featuredPublished("draft"));
    bad(featuredPublished(undefined));
  });
});

describe("fileSizeWithin", () => {
  it("allows up to the limit", () => {
    ok(fileSizeWithin(20 * 1024 * 1024, 20 * 1024 * 1024));
    bad(fileSizeWithin(20 * 1024 * 1024 + 1, 20 * 1024 * 1024));
  });
});

describe("nonBlank", () => {
  it("rejects empty and whitespace-only values", () => {
    ok(nonBlank("Rev. Stella"));
    bad(nonBlank("  "));
    bad(nonBlank(undefined));
  });
});

describe("endsAfterStart", () => {
  const start = "2027-06-19T08:00:00.000Z";
  const message = "It must end after it starts.";
  it("accepts no end", () => {
    ok(endsAfterStart(null, start));
    ok(endsAfterStart("", start));
  });
  it("accepts an end after the start", () => ok(endsAfterStart("2027-06-21T16:00:00.000Z", start)));
  it("refuses an end at the start", () => expect(endsAfterStart(start, start)).toBe(message));
  it("refuses an end before the start", () => expect(endsAfterStart("2027-06-18T08:00:00.000Z", start)).toBe(message));
  it("leaves a missing start to its own rule", () => ok(endsAfterStart("2027-06-21T16:00:00.000Z", null)));
});

describe("optionalHttpsUrl", () => {
  const message = "Use a full link starting with https://.";
  it("accepts no link", () => {
    ok(optionalHttpsUrl(null));
    ok(optionalHttpsUrl(""));
  });
  it("accepts an https link", () => ok(optionalHttpsUrl("https://example.org/register")));
  it("refuses http and a bare address", () => {
    expect(optionalHttpsUrl("http://example.org")).toBe(message);
    expect(optionalHttpsUrl("example.org")).toBe(message);
  });
});
