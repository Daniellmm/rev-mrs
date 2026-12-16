import { slugify } from "@/lib/cms/text";

/**
 * The dashboard's validation rules (spec §4.5). Each is pure and returns
 * `true` or the message the editor sees under the field, which is the shape
 * Payload's field `validate` functions return.
 */
export type Verdict = true | string;

type Text = string | null | undefined;

function filled(value: Text): value is string {
  return typeof value === "string" && value.trim() !== "";
}

/** A URL with an allowed protocol and no spaces, or null. */
function parsedUrl(value: Text, protocols: string[]): URL | null {
  if (!filled(value) || /\s/.test(value)) return null;
  try {
    const url = new URL(value);
    return protocols.includes(url.protocol) ? url : null;
  } catch {
    return null;
  }
}

export function nonBlank(value: Text): Verdict {
  return filled(value) || "This can't be empty.";
}

export type AccentRule = {
  accents?: "any" | "at-least-one" | "exactly-one";
  /** An empty optional heading is fine; a filled-in one is still checked. */
  optional?: boolean;
};

/** Accent heading format (§4.4): not empty, paired asterisks, no empty `**` pair. */
export function accentHeading(value: Text, rule: AccentRule = {}): Verdict {
  if (!filled(value)) return rule.optional ? true : "Type a heading.";

  const markers = value.split("*").length - 1;
  if (markers % 2 !== 0) {
    return "An asterisk is unpaired. Put one on each side of the accent words, like A voice of *grace*.";
  }
  if (value.includes("**")) {
    return "Two asterisks together (**) make an empty accent. Put the accent words between them, or remove them.";
  }

  const accents = markers / 2;
  if (rule.accents === "at-least-one" && accents < 1) {
    return "Mark at least one accent with asterisks, like Raising a *Balanced* Child.";
  }
  if (rule.accents === "exactly-one" && accents !== 1) {
    return "Mark exactly one accent with asterisks, like Back to *Bethel* Retreat.";
  }
  return true;
}

export function exactCount(n: number): (value: unknown[] | null | undefined) => Verdict {
  return (value) => {
    const count = value?.length ?? 0;
    return count === n || `This needs exactly ${n}. It has ${count}.`;
  };
}

export function slugFormat(value: Text): Verdict {
  return (
    (typeof value === "string" && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value)) ||
    "Use only lowercase letters, numbers and single hyphens, like back-to-bethel."
  );
}

/** Courses and series show their meta line on the card, so it is required for them. */
export function metaForKind(meta: Text, kind: Text): Verdict {
  if (kind !== "course" && kind !== "series") return true;
  return filled(meta) || "Courses and series need a meta line, like 8 weeks · Online.";
}

/** `#` is the placeholder the site shows as "coming soon"; anything else must be a web link. */
export function storeHref(value: Text): Verdict {
  if (value === "#") return true;
  return (
    parsedUrl(value, ["https:", "http:"]) !== null ||
    "Use a full link starting with https://, or # while the store link isn't ready."
  );
}

type BuyOption = { blockType: string; href?: string | null };
type Format = { label?: string | null; buy?: BuyOption[] | null };

export function formatsRule(formats: Format[] | null | undefined): Verdict {
  if (!formats?.length) return "Add at least one format.";

  const seen = new Set<string>();
  for (const format of formats) {
    const name = format.label?.trim() || "this format";
    if (!format.buy?.length) return `Add at least one way to buy ${name}.`;

    for (const option of format.buy) {
      if (option.blockType === "store" && storeHref(option.href) !== true) {
        return `The store option for ${name} needs a full link starting with https://, or # while it isn't ready.`;
      }
    }

    const key = slugify(format.label ?? "");
    if (seen.has(key)) return `Two formats are called ${name}. Give each format a different label.`;
    seen.add(key);
  }
  return true;
}

export function youtubeId(value: Text): Verdict {
  return (
    (typeof value === "string" && /^[A-Za-z0-9_-]{11}$/.test(value)) ||
    "Paste the 11-character video ID (the part after watch?v=), not the whole link."
  );
}

export function httpsUrl(value: Text): Verdict {
  return parsedUrl(value, ["https:"]) !== null || "Use a full link starting with https://.";
}

/** An optional link: empty is fine; anything typed must be a full https:// address. */
export function optionalHttpsUrl(value: Text): Verdict {
  return !filled(value) || httpsUrl(value);
}

export function featuredPublished(status: Text): Verdict {
  return status === "published" || "The featured item must be published. Publish it first, or pick another.";
}

export function fileSizeWithin(bytes: number, limit: number): Verdict {
  const megabytes = Number((limit / (1024 * 1024)).toFixed(1));
  return bytes <= limit || `This file is too large. The limit is ${megabytes} MB.`;
}

/** An optional end date must come after the start. A missing start is left to its own required rule. */
export function endsAfterStart(endsAt: Text, startsAt: Text): Verdict {
  if (!filled(endsAt) || !filled(startsAt)) return true;
  return Date.parse(endsAt) > Date.parse(startsAt) || "It must end after it starts.";
}
