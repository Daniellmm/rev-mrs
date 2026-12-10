import type { HeadingPart, RichHeading } from "@/content/types";

/**
 * The text formats the dashboard stores and the site reads. All pure, so the
 * seed, the mapping layer and the dashboard's validators share one definition.
 */

/** `A voice of *grace*` → `[{ text: "A voice of " }, { text: "grace", accent: true }]`. */
export function parseAccentHeading(value: string): RichHeading {
  return value.split("*").flatMap((text, index): HeadingPart[] => {
    if (text === "") return [];
    return index % 2 === 1 ? [{ text, accent: true }] : [{ text }];
  });
}

/** The reverse of `parseAccentHeading`. */
export function formatAccentHeading(heading: RichHeading): string {
  return heading.map((part) => (part.accent ? `*${part.text}*` : part.text)).join("");
}

/** The heading as plain text, without its accent markers. */
export function headingText(value: string): string {
  return value.replaceAll("*", "");
}

/** Splits on one or more blank lines (which may hold spaces or tabs); trims each paragraph and drops empty ones. */
export function splitParagraphs(value: string): string[] {
  return normaliseNewlines(value)
    .split(/\n\s*\n/)
    .map((paragraph) => paragraph.trim())
    .filter(Boolean);
}

export function joinParagraphs(paragraphs: string[]): string {
  return paragraphs.join("\n\n");
}

/** One entry per non-empty line, trimmed. */
export function splitLines(value: string): string[] {
  return normaliseNewlines(value)
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);
}

export function joinLines(lines: string[]): string {
  return lines.join("\n");
}

/** `Arise & Shine Conference` → `arise-and-shine-conference`. */
export function slugify(text: string): string {
  return text
    .normalize("NFKD")
    .replace(/\p{M}/gu, "")
    .toLowerCase()
    .replaceAll("&", " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** The `YYYY-MM-DD` calendar date of an instant in the given time zone. */
export function dateOnly(iso: string, timeZone: string): string {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date(iso));
  const part = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  return `${part("year")}-${part("month")}-${part("day")}`;
}

function normaliseNewlines(value: string): string {
  return value.replace(/\r\n?/g, "\n");
}
