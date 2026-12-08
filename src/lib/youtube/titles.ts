import type { RichHeading } from "@/content/types";

/** A channel-name ending: "|| REV. STELLA AJETOMOBI", "- Rev Stella…", "WITH REV. STELAMARIS…". */
const CHANNEL_SUFFIX = /\s*(?:\|\|?|[-–—]|\bwith\b)\s*rev\.?\s+stel+a.*$/i;
const SMALL_WORDS = new Set(["a", "an", "and", "at", "by", "for", "in", "of", "on", "or", "the", "to"]);
/** Accent words that keep their capital when the rest of the accent is lower-cased. */
const PROPER_NOUNS = new Set(["God", "God's", "Lord", "Lord's", "Jesus", "Christ", "Spirit", "Bethel", "Zion"]);

function collapse(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function titleCase(text: string): string {
  return text
    .split(" ")
    .map((word, index) => {
      const lower = word.toLowerCase();
      if (index > 0 && SMALL_WORDS.has(lower)) return lower;
      return lower.charAt(0).toUpperCase() + lower.slice(1);
    })
    .join(" ");
}

/**
 * A YouTube title made fit for display: first line only, without the channel-name ending,
 * single-spaced, and in title case when it was written in capitals. Never returns "".
 */
export function cleanTitle(raw: string): string {
  const firstLine = raw.split(/\r?\n/).find((line) => line.trim() !== "") ?? "";
  let title = collapse(firstLine.replace(CHANNEL_SUFFIX, ""));
  if (title !== "" && !/\p{Ll}/u.test(title)) title = titleCase(title);
  return title === "" ? collapse(raw) : title;
}

/** Splits a title so its last word becomes the italic accent (lower case unless a proper noun). */
export function toHeading(title: string): RichHeading {
  const cut = title.lastIndexOf(" ");
  const lead = cut === -1 ? "" : title.slice(0, cut + 1);
  const last = cut === -1 ? title : title.slice(cut + 1);
  const bare = last.replace(/[^\p{L}']/gu, "");
  const accent = PROPER_NOUNS.has(bare) ? last : last.toLowerCase();
  return lead ? [{ text: lead }, { text: accent, accent: true }] : [{ text: accent, accent: true }];
}
