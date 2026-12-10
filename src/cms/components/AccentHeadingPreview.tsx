"use client";

import { useField } from "@payloadcms/ui";
import { anton, instrumentSerif } from "@/app/fonts";
import { parseAccentHeading } from "@/lib/cms/text";

/**
 * Shown under every accent heading field: the heading as the site sets it, in Anton
 * capitals with the accent words in Instrument Serif italic.
 */
export function AccentHeadingPreview({ path }: { path: string }) {
  const { value } = useField<string>({ path });
  if (typeof value !== "string" || value.trim() === "") return null;

  return (
    <div style={{ marginTop: 10, padding: "12px 14px", borderRadius: 4, background: "#0a0a0a", color: "#fafafa" }}>
      <div style={{ fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase", opacity: 0.6, marginBottom: 6 }}>
        Preview
      </div>
      <p className={anton.className} style={{ margin: 0, fontSize: 30, lineHeight: 1, textTransform: "uppercase" }}>
        {parseAccentHeading(value).map((part, index) =>
          part.accent ? (
            <em
              key={index}
              className={instrumentSerif.className}
              style={{ fontSize: "1.1em", fontStyle: "italic", textTransform: "none", color: "#e41620" }}
            >
              {part.text}
            </em>
          ) : (
            <span key={index}>{part.text}</span>
          ),
        )}
      </p>
    </div>
  );
}
